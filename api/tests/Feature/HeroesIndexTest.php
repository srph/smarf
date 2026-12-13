<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class HeroesIndexTest extends TestCase
{
    // Tests run against the local MySQL database, so roll back instead of refreshing it.
    use DatabaseTransactions;

    public function test_lists_every_hero_by_name_with_universal_heroes()
    {
        $heroes = collect($this->getJson('/api/heroes')->assertOk()->json('heroes'));

        $this->assertSame($heroes->pluck('name')->sort()->values()->all(), $heroes->pluck('name')->all());
        $this->assertSame('universal', $heroes->firstWhere('name', 'Marci')['attribute']);
        $this->assertSame('strength', $heroes->firstWhere('name', 'Ogre Magi')['attribute']);

        // Heroes the earlier migrations didn't have
        $this->assertNotNull($heroes->firstWhere('name', 'Muerta'));
        $this->assertNotNull($heroes->firstWhere('name', 'Ringmaster'));
    }

    public function test_attributes_are_the_four_dota_ones()
    {
        $attributes = collect($this->getJson('/api/heroes')->json('heroes'))
            ->where('game', 'dota')
            ->pluck('attribute')->unique()->sort()->values()->all();

        $this->assertSame(['agility', 'intelligence', 'strength', 'universal'], $attributes);
    }

    public function test_dota_thumbnails_are_the_uis_webp_portraits()
    {
        $heroes = collect($this->getJson('/api/heroes')->json('heroes'))->where('game', 'dota');

        $this->assertSame('/heroes/dota/antimage.webp', $heroes->firstWhere('name', 'Anti-Mage')['thumbnail']);
        $this->assertSame('/heroes/dota/sand_king.webp', $heroes->firstWhere('name', 'Sand King')['thumbnail']);
        $this->assertEmpty($heroes->reject(fn ($hero) => preg_match('#^/heroes/dota/[a-z0-9_]+\.webp$#', $hero['thumbnail'])));
    }

    public function test_lists_the_44_deadlock_heroes_without_attributes()
    {
        $heroes = collect($this->getJson('/api/heroes')->json('heroes'))->where('game', 'deadlock');

        $this->assertCount(44, $heroes);
        $this->assertSame([null], $heroes->pluck('attribute')->unique()->values()->all());
        $this->assertSame('/heroes/deadlock/mo-and-krill.webp', $heroes->firstWhere('name', 'Mo & Krill')['thumbnail']);
    }
}
