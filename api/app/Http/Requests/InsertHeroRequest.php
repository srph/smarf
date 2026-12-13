<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InsertHeroRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        return [
            // Only the board's game's heroes
            'hero_id' => [
                'required',
                Rule::exists('heroes', 'id')->where('game', $this->route('category')->board->game)
            ],
            'hero_order' => 'required|numeric',
            'category_height' => 'required|numeric'
        ];
    }
}
