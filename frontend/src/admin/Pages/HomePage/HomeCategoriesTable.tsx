import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import {
  createHomeCategories,
  getHomeCategories,
  updateHomeCategory,
  type HomeCategory,
} from "../../../api/admin";

type CategorySection = HomeCategory["section"];
type CategoryValues = Pick<HomeCategory, "name" | "image" | "categoryId">;

interface HomeCategoriesTableProps {
  section: CategorySection;
  title: string;
}

const emptyValues: CategoryValues = { name: "", image: "", categoryId: "" };

const HomeCategoriesTable = ({ section, title }: HomeCategoriesTableProps) => {
  const [categories, setCategories] = React.useState<HomeCategory[]>([]);
  const [newCategory, setNewCategory] = React.useState<CategoryValues>(emptyValues);
  const [editingCategory, setEditingCategory] = React.useState<HomeCategory | null>(null);
  const [editValues, setEditValues] = React.useState<CategoryValues>(emptyValues);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadCategories = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setCategories(await getHomeCategories(section, signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load home page categories."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [section]);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadCategories(controller.signal);
    return () => controller.abort();
  }, [loadCategories]);

  const createCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createHomeCategories([{ ...newCategory, section }]);
      setNewCategory(emptyValues);
      await loadCategories();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create the category."
      );
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async () => {
    if (!editingCategory) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateHomeCategory(editingCategory.id, {
        ...editValues,
        section,
      });
      setCategories((current) =>
        current.map((category) =>
          category.id === updated.id ? updated : category
        )
      );
      setEditingCategory(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update the category."
      );
    } finally {
      setSaving(false);
    }
  };

  const openEditor = (category: HomeCategory) => {
    setEditingCategory(category);
    setEditValues({
      name: category.name,
      image: category.image,
      categoryId: category.categoryId,
    });
  };

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">{title}</h1>
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadCategories()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      <Paper component="form" onSubmit={(event) => void createCategory(event)} className="p-4">
        <h2 className="mb-4 text-lg font-semibold">Add category</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <TextField
            required
            label="Name"
            value={newCategory.name}
            onChange={(event) =>
              setNewCategory((current) => ({ ...current, name: event.target.value }))
            }
          />
          <TextField
            required
            label="Product category ID"
            value={newCategory.categoryId}
            onChange={(event) =>
              setNewCategory((current) => ({
                ...current,
                categoryId: event.target.value,
              }))
            }
          />
          <TextField
            required
            type="url"
            label="Image URL"
            value={newCategory.image}
            onChange={(event) =>
              setNewCategory((current) => ({ ...current, image: event.target.value }))
            }
          />
        </div>
        <Button type="submit" variant="contained" disabled={saving} sx={{ mt: 2 }}>
          {saving ? <CircularProgress size={20} color="inherit" /> : "Add category"}
        </Button>
      </Paper>
      {loading ? (
        <div className="flex min-h-40 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          No categories are configured for this section.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table aria-label={`${title} categories`}>
            <TableHead>
              <TableRow>
                <TableCell>Image</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Product category ID</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <img
                      src={category.image}
                      alt=""
                      className="h-12 w-12 rounded object-cover"
                    />
                  </TableCell>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>{category.categoryId}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      aria-label={`Edit ${category.name}`}
                      onClick={() => openEditor(category)}
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog
        open={Boolean(editingCategory)}
        onClose={() => !saving && setEditingCategory(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit category</DialogTitle>
        <DialogContent className="flex flex-col gap-4 pt-3">
          <TextField
            required
            label="Name"
            value={editValues.name}
            onChange={(event) =>
              setEditValues((current) => ({ ...current, name: event.target.value }))
            }
          />
          <TextField
            required
            label="Product category ID"
            value={editValues.categoryId}
            onChange={(event) =>
              setEditValues((current) => ({
                ...current,
                categoryId: event.target.value,
              }))
            }
          />
          <TextField
            required
            type="url"
            label="Image URL"
            value={editValues.image}
            onChange={(event) =>
              setEditValues((current) => ({ ...current, image: event.target.value }))
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingCategory(null)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={() => void saveCategory()} disabled={saving} variant="contained">
            {saving ? <CircularProgress size={20} color="inherit" /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
};

export default HomeCategoriesTable;
