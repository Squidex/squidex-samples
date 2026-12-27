from uuid import uuid4

from squidex import CreateUserDto, SquidexClient


def test_should_create_and_fetch_user(client: SquidexClient) -> None:
    request = CreateUserDto(
        email=f"user{uuid4()}@email.com",
        display_name="Jane Smith",
        password="1q2w3e$R",
        permissions=[],
    )

    created = client.user_management.post_user(request)
    user = client.user_management.get_user(created.id)

    assert user.email == request.email
    assert user.display_name == request.display_name
