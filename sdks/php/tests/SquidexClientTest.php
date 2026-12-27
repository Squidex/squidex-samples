<?php

namespace Squidex\Client\Test;

use PHPUnit\Framework\TestCase;
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

class SquidexClientTest extends TestCase
{
    public function testCreateAllApis()
    {
        $client = new SquidexClient(new Configuration());

        foreach (glob(__DIR__ . '/../lib/Api/*Api.php') as $file) {
            $className = basename($file, '.php');
            $method = lcfirst(substr($className, 0, -3));

            $this->assertInstanceOf("Squidex\\Client\\Api\\$className", $client->$method());
        }
    }
}
