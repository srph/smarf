<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderHeroRequest extends FormRequest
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
            'from_category_height' => 'required|numeric',
            // A category on the same board, so a hero can't reach another game's board
            'to_category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('board_id', $this->route('category')->board_id)
            ],
            'to_category_height' => 'required|numeric',
            'hero_order' => 'required|numeric'
        ];
    }
}
