import json
import time
from threading import Lock
from typing import Any, Dict, Mapping, Optional
from urllib.parse import quote

from squidex.api.apps_api import AppsApi
from squidex.api.assets_api import AssetsApi
from squidex.api.backups_api import BackupsApi
from squidex.api.contents_api import ContentsApi
from squidex.api.diagnostics_api import DiagnosticsApi
from squidex.api.event_consumers_api import EventConsumersApi
from squidex.api.history_api import HistoryApi
from squidex.api.jobs_api import JobsApi
from squidex.api.languages_api import LanguagesApi
from squidex.api.news_api import NewsApi
from squidex.api.ping_api import PingApi
from squidex.api.plans_api import PlansApi
from squidex.api.rules_api import RulesApi
from squidex.api.schemas_api import SchemasApi
from squidex.api.script_logs_api import ScriptLogsApi
from squidex.api.search_api import SearchApi
from squidex.api.statistics_api import StatisticsApi
from squidex.api.teams_api import TeamsApi
from squidex.api.templates_api import TemplatesApi
from squidex.api.translations_api import TranslationsApi
from squidex.api.user_management_api import UserManagementApi
from squidex.api.users_api import UsersApi
from squidex.api_client import ApiClient
from squidex.configuration import Configuration
from squidex.exceptions import ApiException
from squidex.rest import RESTResponse

# Renew the token before it expires, because the request also needs some time.
TOKEN_EXPIRATION_BUFFER_SECONDS = 60


class SquidexClient:
    def __init__(
        self,
        app_name: str,
        client_id: str,
        client_secret: str,
        url: str = "https://cloud.squidex.io",
        custom_headers: Optional[Mapping[str, str]] = None,
        timeout: Optional[float] = None,
        verify_ssl: bool = True,
    ) -> None:
        if not app_name:
            raise ValueError("'app_name' is required.")

        if not client_id:
            raise ValueError("'client_id' is required.")

        if not client_secret:
            raise ValueError("'client_secret' is required.")

        self.app_name = app_name
        self.url = url.rstrip("/")

        configuration = Configuration(host=self.url)
        configuration.verify_ssl = verify_ssl

        api_client = _AuthenticatedApiClient(configuration, app_name, client_id, client_secret, timeout)
        for name, value in (custom_headers or {}).items():
            api_client.set_default_header(name, value)

        self.apps = AppsApi(api_client)
        self.assets = AssetsApi(api_client)
        self.backups = BackupsApi(api_client)
        self.contents = ContentsApi(api_client)
        self.diagnostics = DiagnosticsApi(api_client)
        self.event_consumers = EventConsumersApi(api_client)
        self.history = HistoryApi(api_client)
        self.jobs = JobsApi(api_client)
        self.languages = LanguagesApi(api_client)
        self.news = NewsApi(api_client)
        self.ping = PingApi(api_client)
        self.plans = PlansApi(api_client)
        self.rules = RulesApi(api_client)
        self.schemas = SchemasApi(api_client)
        self.script_logs = ScriptLogsApi(api_client)
        self.search = SearchApi(api_client)
        self.statistics = StatisticsApi(api_client)
        self.teams = TeamsApi(api_client)
        self.templates = TemplatesApi(api_client)
        self.translations = TranslationsApi(api_client)
        self.user_management = UserManagementApi(api_client)
        self.users = UsersApi(api_client)


class _AuthenticatedApiClient(ApiClient):
    def __init__(
        self,
        configuration: Configuration,
        app_name: str,
        client_id: str,
        client_secret: str,
        timeout: Optional[float],
    ) -> None:
        super().__init__(configuration)

        self._app_name = quote(app_name, safe="")
        self._client_id = client_id
        self._client_secret = client_secret
        self._timeout = timeout
        self._token: Optional[str] = None
        self._token_expires_at = 0.0
        self._token_lock = Lock()

    def call_api(
        self,
        method: str,
        url: str,
        header_params: Optional[Dict[str, Any]] = None,
        body: Any = None,
        post_params: Any = None,
        _request_timeout: Any = None,
    ) -> RESTResponse:
        url = url.replace("$app$", self._app_name)
        timeout = _request_timeout or self._timeout

        def send(token: str) -> RESTResponse:
            # The generated code changes the headers of file uploads, therefore use a copy.
            headers = {**(header_params or {}), "Authorization": f"Bearer {token}"}

            return super(_AuthenticatedApiClient, self).call_api(method, url, headers, body, post_params, timeout)

        token = self._get_token(timeout)
        response = send(token)
        if response.status != 401:
            return response

        # Release the connection before the request is sent again.
        response.read()

        self._clear_token(token)
        return send(self._get_token(timeout))

    def _get_token(self, timeout: Any) -> str:
        # Concurrent requests wait for the same token.
        with self._token_lock:
            if self._token and self._token_expires_at > time.monotonic():
                return self._token

            token, expires_in = self._request_token(timeout)

            self._token = token
            self._token_expires_at = time.monotonic() + expires_in - TOKEN_EXPIRATION_BUFFER_SECONDS
            return token

    def _clear_token(self, token: str) -> None:
        with self._token_lock:
            # Another request could have renewed the token already.
            if self._token == token:
                self._token = None

    def _request_token(self, timeout: Any) -> tuple[str, float]:
        response = self.rest_client.request(
            "POST",
            f"{self.configuration.host}/identity-server/connect/token",
            headers={**self.default_headers, "Content-Type": "application/x-www-form-urlencoded"},
            post_params=[
                ("grant_type", "client_credentials"),
                ("client_id", self._client_id),
                ("client_secret", self._client_secret),
                ("scope", "squidex-api"),
            ],
            _request_timeout=timeout,
        )
        response.read()

        text = response.data.decode("utf-8", "replace")
        if response.status != 200:
            raise ApiException.from_response(http_resp=response, body=text, data=None)

        try:
            result = json.loads(text)
            return str(result["access_token"]), float(result["expires_in"])
        except (KeyError, TypeError, ValueError) as error:
            raise ApiException(status=response.status, reason="The token response is not valid.") from error
