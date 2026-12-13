<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

use App\Models\Category;
use App\Models\Hero;

class CreateBoardRequest extends FormRequest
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
            'name' => 'required',
            // Dota when left out
            'game' => ['sometimes', Rule::in(Hero::GAMES)],
            'categories.*.name' => 'required',
            'categories.*.x_position' => 'required|numeric',
            'categories.*.y_position' => 'required|numeric',
            'categories.*.width' => 'required|numeric',
            'categories.*.height' => 'required|numeric',
            'categories.*.color' => ['nullable', Rule::in(Category::COLORS)],
            // Only the board's game's heroes
            'categories.*.heroes.*.id' => [
                'required',
                Rule::exists('heroes', 'id')->where('game', $this->input('game', 'dota'))
            ],
            'categories.*.heroes.*.order' => 'required|numeric',
        ];
    }
}
