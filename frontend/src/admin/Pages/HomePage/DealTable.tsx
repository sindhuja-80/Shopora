import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  deleteDeal,
  getDeals,
  getHomeCategories,
  updateDeal,
  type Deal,
  type HomeCategory,
} from "../../../api/admin";

const DealTable = () => {
  const [deals, setDeals] = React.useState<Deal[]>([]);
  const [categories, setCategories] = React.useState<HomeCategory[]>([]);
  const [editingDeal, setEditingDeal] = React.useState<Deal | null>(null);
  const [discount, setDiscount] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [busyDeal, setBusyDeal] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [dealList, categoryList] = await Promise.all([
        getDeals(signal),
        getHomeCategories("DEALS", signal),
      ]);
      setDeals(dealList);
      setCategories(categoryList);
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load deals."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const openEditor = (deal: Deal) => {
    setEditingDeal(deal);
    setDiscount(String(deal.discount));
    setCategoryId(String(deal.category.id));
  };

  const saveDeal = async () => {
    if (!editingDeal) return;
    setBusyDeal(editingDeal.id);
    setError(null);
    try {
      const updated = await updateDeal(
        editingDeal.id,
        Number(discount),
        Number(categoryId)
      );
      setDeals((current) =>
        current.map((deal) => (deal.id === updated.id ? updated : deal))
      );
      setEditingDeal(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update this deal."
      );
    } finally {
      setBusyDeal(null);
    }
  };

  const removeDeal = async (deal: Deal) => {
    setBusyDeal(deal.id);
    setError(null);
    try {
      await deleteDeal(deal.id);
      setDeals((current) => current.filter((item) => item.id !== deal.id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete this deal."
      );
    } finally {
      setBusyDeal(null);
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Deals</h2>
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : deals.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          No deals have been created.
        </div>
      ) : (
        <TableContainer component={Paper} elevation={1}>
          <Table aria-label="Deals">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Image</TableCell>
                <TableCell>Discount</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deals.map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell>{deal.id}</TableCell>
                  <TableCell>{deal.category.name}</TableCell>
                  <TableCell>
                    <img
                      src={deal.category.image}
                      alt=""
                      className="h-12 w-12 rounded object-cover"
                    />
                  </TableCell>
                  <TableCell>{deal.discount}%</TableCell>
                  <TableCell align="right">
                    <IconButton
                      aria-label={`Edit deal ${deal.id}`}
                      onClick={() => openEditor(deal)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      aria-label={`Delete deal ${deal.id}`}
                      disabled={busyDeal === deal.id}
                      onClick={() => void removeDeal(deal)}
                    >
                      {busyDeal === deal.id ? (
                        <CircularProgress size={18} />
                      ) : (
                        <DeleteIcon />
                      )}
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog
        open={Boolean(editingDeal)}
        onClose={() => !busyDeal && setEditingDeal(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit deal</DialogTitle>
        <DialogContent className="flex flex-col gap-4 pt-3">
          <TextField
            required
            label="Discount percentage"
            type="number"
            slotProps={{ htmlInput: { min: 1, max: 100 } }}
            value={discount}
            onChange={(event) => setDiscount(event.target.value)}
          />
          <FormControl required fullWidth>
            <InputLabel id="edit-deal-category-label">Category</InputLabel>
            <Select
              labelId="edit-deal-category-label"
              label="Category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {categories.map((category) => (
                <MenuItem key={category.id} value={String(category.id)}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingDeal(null)} disabled={busyDeal !== null}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => void saveDeal()}
            disabled={busyDeal !== null || !discount || !categoryId}
          >
            {busyDeal !== null ? <CircularProgress size={20} /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
};

export default DealTable;
