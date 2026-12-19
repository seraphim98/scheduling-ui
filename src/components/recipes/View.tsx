import { Button, Table, Header, SpaceBetween } from "@cloudscape-design/components";
import { useCallback, useEffect, useState } from "react";
import {RecipeData} from "../../models/Recipe";
import Recipe from "../../models/Recipe";
import UpsertRecipe from "./Upsert";
import ShoppingList from "./ShoppingList";
import { BaseProps } from "../../props/BaseProps";

export default function ViewRecipes(props: BaseProps) {
    const [recipes, setRecipes] = useState<Array<Recipe>>([]);
    const [upsertFormVisible, setUpsertFormVisible] = useState(false);
    const [shoppingListVisible, setShoppingListVisible] = useState(false);
    const [selectedItems, setSelectedItems] = useState<Array<Recipe>>([]);
    const [loading, setLoading] = useState(false);
    const getData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await props.client.list("Recipes");
            setRecipes((data ?? []).map((x: RecipeData) => new Recipe(x.id, x.name, x.type, x.ingredients)));
        } catch (error) {
            console.error("Unable to get recipes");
            console.log(error);
        }
        setLoading(false);
    }, [props.client]);
    useEffect(() => {
        getData();
    }, [getData]);

    const deleteSelectedItems = useCallback(async () => {
        const ids = selectedItems.map(x => x.id);
        try {
            await Promise.all(selectedItems.map(x => props.client.delete(x.id, "Recipes")));
            setRecipes(recipes.filter(x => !ids.includes(x.id)));
            setSelectedItems([]);
        } catch (error) {
            console.error("Unable to delete recipes");
            console.log(error);
        }
    }, [props.client, recipes, selectedItems]);
    
    return (<>
        <Table
            items={recipes}
            resizableColumns
            header={<Header actions={
                <SpaceBetween direction="horizontal" size="m">
                    <Button iconName="refresh" iconAlt="refresh" onClick={getData}>Refresh</Button>
                    <Button disabled={selectedItems.length === 0} onClick={() => {
                        setShoppingListVisible(true);
                        }}>Show shopping list </Button>
                    <Button onClick={() => {setUpsertFormVisible(true)}}> Add new recipe </Button>
                    <Button disabled={selectedItems.length !== 1} onClick={() => {setUpsertFormVisible(true)}}> Edit recipe </Button>
                    <Button onClick={deleteSelectedItems}>Delete</Button>
                </SpaceBetween>}>
                Recipes
            </Header>}
            onSelectionChange={({ detail }) =>
                setSelectedItems(detail.selectedItems)
            }
            selectedItems={selectedItems}
            selectionType="multi"
            loading={loading}
            ariaLabels={{
            selectionGroupLabel: "Items selection",
            allItemsSelectionLabel: ({ selectedItems }) =>
                `${selectedItems.length} ${
                selectedItems.length === 1 ? "item" : "items"
                } selected`,
            itemSelectionLabel: ({ }, item) =>
                item.id
            }}
            columnDefinitions={[
            {
                id: "variable",
                header: "Variable name",
                cell: (item) => item.id,
                isRowHeader: true
            },
            {
                id: "name",
                header: "Name",
                cell: (item) => item.name,
                isRowHeader: true
            },
            {
                id: "type",
                header: "Type",
                cell: (item) => item.type.split(",").sort((a, b) => a.localeCompare(b)).join(", ")
            }
            ]}
            columnDisplay={[
                { id: "name", visible: true },
                { id: "type", visible: true }
            ]}
        />

        <UpsertRecipe client={props.client} visible={upsertFormVisible} setVisible={setUpsertFormVisible} selectedRecipe={selectedItems[0]} setRecipes={setRecipes} recipes={recipes}/>
        <ShoppingList visible={shoppingListVisible} setVisible={setShoppingListVisible} selectedRecipes={selectedItems} setSelectedRecipes={setSelectedItems}/>
    </>);
}