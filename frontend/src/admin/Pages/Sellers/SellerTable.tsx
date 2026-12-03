import React from "react";
import {
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import Paper from "@mui/material/Paper";
import {
  getAdminSellers,
  updateSellerStatus,
  type AccountStatus,
  type AdminSeller,
} from "../../../api/admin";

const accountStatuses: AccountStatus[] = [
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "DEACTIVATED",
  "BANNED",
  "CLOSED",
];

const SellerTable = () => {
  const [sellers, setSellers] = React.useState<AdminSeller[]>([]);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [busySeller, setBusySeller] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getAdminSellers(
      statusFilter === "ALL" ? undefined : (statusFilter as AccountStatus),
      controller.signal
    )
      .then(setSellers)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load sellers."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [statusFilter]);

  const handleStatusChange = async (
    seller: AdminSeller,
    event: SelectChangeEvent<AccountStatus>
  ) => {
    const nextStatus = event.target.value;
    setBusySeller(seller.id);
    setError(null);
    try {
      await updateSellerStatus(seller.id, nextStatus);
      setSellers((current) =>
        statusFilter === "ALL"
          ? current.map((item) =>
              item.id === seller.id
                ? { ...item, accountStatus: nextStatus }
                : item
            )
          : current.filter((item) => item.id !== seller.id || item.accountStatus === nextStatus)
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update this seller."
      );
    } finally {
      setBusySeller(null);
    }
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Seller management</h1>
        <FormControl sx={{ minWidth: 240 }} size="small">
          <InputLabel id="seller-status-filter-label">Account status</InputLabel>
          <Select
            labelId="seller-status-filter-label"
            value={statusFilter}
            label="Account status"
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <MenuItem value="ALL">All sellers</MenuItem>
            {accountStatuses.map((status) => (
              <MenuItem key={status} value={status}>
                {status.replaceAll("_", " ")}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </header>

      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : sellers.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          No sellers match this status.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table aria-label="Seller management">
            <TableHead>
              <TableRow>
                <TableCell>Seller</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Mobile</TableCell>
                <TableCell>Business</TableCell>
                <TableCell>GSTIN</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Update status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sellers.map((seller) => (
                <TableRow key={seller.id}>
                  <TableCell>{seller.sellerName}</TableCell>
                  <TableCell>{seller.email}</TableCell>
                  <TableCell>{seller.mobile}</TableCell>
                  <TableCell>{seller.businessName || "—"}</TableCell>
                  <TableCell>{seller.GSTIN || "—"}</TableCell>
                  <TableCell>{seller.accountStatus.replaceAll("_", " ")}</TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={seller.accountStatus}
                      disabled={busySeller === seller.id}
                      inputProps={{ "aria-label": `Update ${seller.sellerName} status` }}
                      onChange={(event) => void handleStatusChange(seller, event)}
                    >
                      {accountStatuses.map((status) => (
                        <MenuItem key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  );
};

export default SellerTable;
