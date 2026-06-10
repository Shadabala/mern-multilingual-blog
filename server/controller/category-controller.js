import Category from '../model/category.js';

export const getCategories = async (request, response) => {
    try {
        const categories = await Category.find({});
        response.status(200).json(categories);
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const createCategory = async (request, response) => {
    try {
        const existing = await Category.findOne({ name: request.body.name });
        if (existing) {
            return response.status(400).json({ msg: 'Category already exists' });
        }
        const category = new Category({ name: request.body.name });
        await category.save();
        response.status(200).json({ msg: 'Category created', data: category });
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}
