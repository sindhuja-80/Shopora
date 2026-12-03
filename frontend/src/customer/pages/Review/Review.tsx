import { Alert, Button, CircularProgress, Rating, TextField } from "@mui/material";
import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../../../api/products";
import { createProductReview, getProductReviews, type ProductReview } from "../../../api/reviews";
import { getAuthRole } from "../../../api/authStorage";
import type { Product } from "../../../types/Product";
import ReviewCard from "./ReviewCard";

const Review = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = React.useState<Product | null>(null);
  const [reviews, setReviews] = React.useState<ProductReview[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [reviewText, setReviewText] = React.useState("");
  const [reviewRating, setReviewRating] = React.useState<number | null>(0);

  React.useEffect(() => {
    const controller = new AbortController();
    if (!productId) {
      setError("Product was not found.");
      setLoading(false);
      return () => controller.abort();
    }

    setLoading(true);
    setError(null);
    Promise.all([
      getProduct(productId, controller.signal),
      getProductReviews(productId, controller.signal),
    ])
      .then(([loadedProduct, loadedReviews]) => {
        setProduct(loadedProduct);
        setReviews(loadedReviews);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load this product's reviews."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [productId]);

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!productId || !reviewRating || !reviewText.trim()) return;
    if (getAuthRole() !== "ROLE_CUSTOMER") {
      navigate(`/account/login?next=${encodeURIComponent(`/reviews/${productId}`)}`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const review = await createProductReview(
        productId,
        reviewText.trim(),
        reviewRating
      );
      setReviews((current) => [review, ...current]);
      setReviewText("");
      setReviewRating(0);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <CircularProgress />
      </div>
    );
  }

  if (error && !product) {
    return <main className="mx-auto max-w-3xl px-5 py-12"><Alert severity="error">{error}</Alert></main>;
  }

  if (!product) {
    return <main className="mx-auto max-w-3xl px-5 py-12"><Alert severity="error">Product was not found.</Alert></main>;
  }

  return (
    <main className="flex flex-col gap-10 p-5 lg:flex-row lg:px-20">
      <section className="w-full space-y-3 lg:w-[30%]">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.title}
            className="max-h-96 w-full object-contain"
          />
        ) : (
          <div className="flex h-64 items-center justify-center bg-gray-100 text-gray-500">
            Image unavailable
          </div>
        )}
        <h1 className="text-xl font-bold">{product.title}</h1>
        <p className="text-gray-600">{product.description}</p>
        <p className="font-semibold">₹{product.sellingPrice.toLocaleString("en-IN")}</p>
      </section>

      <section className="w-full space-y-5 lg:flex-1">
        <h2 className="text-xl font-semibold">Customer reviews ({reviews.length})</h2>
        {error && <Alert severity="error">{error}</Alert>}
        {getAuthRole() === "ROLE_CUSTOMER" ? (
          <form onSubmit={(event) => void submitReview(event)} className="space-y-3 rounded border p-4">
            <h3 className="font-semibold">Write a review</h3>
            <Rating
              value={reviewRating}
              onChange={(_event, value) => setReviewRating(value)}
              aria-label="Your rating"
            />
            <TextField
              fullWidth
              required
              multiline
              minRows={3}
              label="Your review"
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 2000 } }}
              helperText={`${reviewText.length}/2000`}
            />
            <Button type="submit" variant="contained" disabled={submitting || !reviewRating}>
              {submitting ? "Submitting..." : "Submit review"}
            </Button>
          </form>
        ) : (
          <p className="text-sm text-gray-600">
            <Link
              className="text-teal-700 underline"
              to={`/account/login?next=${encodeURIComponent(`/reviews/${product.id}`)}`}
            >
              Sign in as a customer
            </Link>{" "}
            to write a review.
          </p>
        )}
        {reviews.length ? (
          <div className="space-y-5">
            {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
          </div>
        ) : (
          <p className="rounded border p-8 text-center text-gray-600">
            No reviews yet. Be the first to share your experience.
          </p>
        )}
      </section>
    </main>
  );
};

export default Review;
