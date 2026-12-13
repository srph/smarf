<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Dota thumbnails were Steam's 256×144 PNGs (about 65 KB each). The UI now serves them as WebP from
 * public/heroes/dota (ui/scripts/dota-portraits.sh), keeping Steam's file names.
 */
return new class extends Migration
{
    protected $cdn = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/';

    public function up()
    {
        $this->swap($this->cdn, '.png', '/heroes/dota/', '.webp');
    }

    public function down()
    {
        $this->swap('/heroes/dota/', '.webp', $this->cdn, '.png');
    }

    // Moves every Dota thumbnail from one folder and extension to another, keeping its file name.
    protected function swap(string $fromDir, string $fromExt, string $toDir, string $toExt)
    {
        DB::table('heroes')->where('game', 'dota')->where('thumbnail', 'like', "{$fromDir}%{$fromExt}")->update([
            'thumbnail' => DB::raw('REPLACE(REPLACE(thumbnail, ' . DB::getPdo()->quote($fromDir) . ', '
                . DB::getPdo()->quote($toDir) . '), ' . DB::getPdo()->quote($fromExt) . ', '
                . DB::getPdo()->quote($toExt) . ')')
        ]);
    }
};
