import Recipe from "../models/Recipe";
import { BaseProps } from "./BaseProps";

export default interface UpsertRecipeProps extends BaseProps {
    visible: boolean;
    recipes: Array<Recipe>;
    setVisible:  React.Dispatch<React.SetStateAction<boolean>>;
    selectedRecipe?: Recipe;
    setRecipes: React.Dispatch<React.SetStateAction<Array<Recipe>>>;
}