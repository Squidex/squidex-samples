<?php

namespace Squidex\Client\Test;

use GuzzleHttp\Promise\Create;
use GuzzleHttp\Psr7\Request;
use GuzzleHttp\Psr7\Response;
use Squidex\Client\AccessToken;
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

use function Squidex\Client\requestToken;

class SquidexClientTest extends TestBase
{
    public function testCreateAllApis()
    {
        $client = new SquidexClient(new Configuration());

        foreach (glob(__DIR__ . '/../lib/Api/*Api.php') as $file) {
            $className = basename($file, '.php');
            $method = lcfirst(substr($className, 0, -3));

            $this->assertInstanceOf("Squidex\\Client\\Api\\$className", $client->$method());
        }

        // The clients must also be correct when they are requested again.
        foreach (glob(__DIR__ . '/../lib/Api/*Api.php') as $file) {
            $className = basename($file, '.php');
            $method = lcfirst(substr($className, 0, -3));

            $this->assertInstanceOf("Squidex\\Client\\Api\\$className", $client->$method());
        }
    }

    public function testRequestNewTokenWhenTokenIsExpired()
    {
        $this->assertNewToken(new AccessToken('invalid', -10));
    }

    public function testRequestNewTokenWhenTokenIsRejected()
    {
        $this->assertNewToken(new AccessToken('invalid', 3600));
    }

    public function testVerifyCertificateOfTokenRequest()
    {
        $config = $this->createConfig();
        $config->setIgnoreCertificates(false);

        $usedOptions = null;
        $middleware = requestToken($config, function ($request, $options) use (&$usedOptions) {
            $usedOptions = $options;

            return Create::promiseFor(new Response(200, [], '{"access_token":"token","expires_in":3600}'));
        });

        $request = new Request('GET', '/');
        $middleware(function () {
            return Create::promiseFor(new Response(200));
        })($request, [])->wait();

        $this->assertTrue($usedOptions['verify']);
    }

    private function assertNewToken($token)
    {
        $config = $this->createConfig();
        $config->getTokenStore()->set($token);

        $client = new SquidexClient($config);

        $this->assertNotEmpty($client->languages()->getLanguages());
        $this->assertNotNull($client->apps()->getClients());
        $this->assertNotEquals('invalid', $config->getTokenStore()->get()->getAccessToken());
    }

    private function createConfig()
    {
        $source = TestUtils::getClient()->getConfig();

        $config = new Configuration();
        $config->setHost($source->getHost());
        $config->setClientId($source->getClientId());
        $config->setClientSecret($source->getClientSecret());
        $config->setAppName($source->getAppName());
        $config->setIgnoreCertificates(true);

        return $config;
    }
}
