<?php

namespace App\Sage;

use Illuminate\Container\Container as BaseContainer;

class Container extends BaseContainer
{
    /**
     * Illuminate's view package registers cleanup callbacks for the end of a Laravel
     * request (Application::terminating). WordPress has no such lifecycle and PHP frees
     * everything when the request ends, so the callbacks are not needed.
     *
     * @param callable|string $callback
     * @return $this
     */
    public function terminating($callback)
    {
        return $this;
    }
}
