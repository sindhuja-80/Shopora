import React, { useState } from "react";
import { useFormik } from "formik";
import Grid2 from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import CloseIcon from "@mui/icons-material/Close";
import { uploadToCloudinary } from "../../../Util/uploadToCloudinary";
import http from "../../../api/http";
import { mainCategory } from "../../../data/category/mainCategory";
import { electronicsLevelTwo } from "../../../data/category/leveltwo/electronicsLevelTwo";
import { furnitureLevelTwo } from "../../../data/category/leveltwo/furnitureLevelTwo";
import { menLevelTwo } from "../../../data/category/leveltwo/menLevelTwo";
import { womenLevelTwo } from "../../../data/category/leveltwo/womenLevelTwo";
import { electronicsLevelThree } from "../../../data/category/levelthree/electronicsLevelThree";
import { furnitureLevelThree } from "../../../data/category/levelthree/furnitureLevelThree";
import { menLevelThree } from "../../../data/category/levelthree/menLevelThree";
import { womenLevelThree } from "../../../data/category/levelthree/womenLevelThree";
import Alert from "@mui/material/Alert";
import {
  createAdminProduct,
  getAdminSellers,
  type AdminSeller,
} from "../../../api/admin";

const categoryTwo = [
  ...menLevelTwo,
  ...womenLevelTwo,
  ...furnitureLevelTwo,
  ...electronicsLevelTwo,
];
const categoryThree = [
  ...menLevelThree,
  ...womenLevelThree,
  ...furnitureLevelThree,
  ...electronicsLevelThree,
];
const productColors = [
  "Black",
  "White",
  "Gray",
  "Charcoal",
  "Brown",
  "Beige",
  "Cream",
  "Red",
  "Maroon",
  "Pink",
  "Purple",
  "Magenta",
  "Blue",
  "Navy",
  "Sky Blue",
  "Light Blue",
  "Cyan",
  "Teal",
  "Green",
  "Dark Green",
  "Olive",
  "Yellow",
  "Orange",
  "Gold",
  "Silver",
  "Khaki",
  "Multicolor",
];

export const AddProductForm = ({ adminMode = false }: { adminMode?: boolean }) => {
  const [uploadImage, setUploadingImage] = useState(false);
  const [adminSellers, setAdminSellers] = useState<AdminSeller[]>([]);
  const [selectedSellerId, setSelectedSellerId] = useState("");
  const [feedback, setFeedback] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      mrpPrice: "",
      sellingPrice: "",
      quantity: "",
      color: "",
      images: [] as string[],
      category: "",
      category2: "",
      category3: "",
      sizes: "",
    },
    onSubmit: async (values, { resetForm }) => {
      setFeedback(null);
      try {
        if (adminMode && !selectedSellerId) {
          throw new Error("Choose an active seller for this product.");
        }
        if (values.images.length === 0) {
          throw new Error("Upload at least one product image.");
        }
        const categoryLevelTwo = categoryTwo.find(
          (category) => category.categoryId === values.category2
        );
        const categoryLevelThree = categoryThree.find(
          (category) => category.categoryId === values.category3
        );
        if (
          !categoryLevelTwo ||
          !categoryLevelThree ||
          categoryLevelTwo.parentCategoryId !== values.category ||
          categoryLevelThree.parentCategoryId !== categoryLevelTwo.categoryId
        ) {
          throw new Error("Choose a valid product category.");
        }
        const productPayload = {
          title: values.title.trim(),
          description: values.description.trim(),
          color: values.color,
          images: values.images,
          category: values.category,
          category2: categoryLevelTwo.categoryId,
          category3: categoryLevelThree.categoryId,
          sizes: values.sizes,
          mrpPrice: Number(values.mrpPrice),
          sellingPrice: Number(values.sellingPrice),
          quantity: Number(values.quantity),
        };
        if (adminMode) {
          await createAdminProduct(Number(selectedSellerId), productPayload);
        } else {
          await http.post("/sellers/products", productPayload);
        }
        resetForm();
        setSelectedSellerId("");
        setFeedback({ severity: "success", message: "Product added successfully." });
      } catch (error) {
        setFeedback({
          severity: "error",
          message:
            error instanceof Error ? error.message : "Unable to add this product.",
        });
      }
    },
  });

  React.useEffect(() => {
    if (!adminMode) return;
    const controller = new AbortController();
    getAdminSellers("ACTIVE", controller.signal)
      .then(setAdminSellers)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setFeedback({
          severity: "error",
          message:
            error instanceof Error ? error.message : "Unable to load active sellers.",
        });
      });
    return () => controller.abort();
  }, [adminMode]);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []) as File[];

    if (!files.length) return;

    setUploadingImage(true);

    try {
      const uploadedImages = await Promise.all(
        files.map((file) => uploadToCloudinary(file))
      );

      if (uploadedImages.some((image) => !image)) {
        throw new Error("One or more product images could not be uploaded.");
      }
      formik.setFieldValue("images", [
        ...formik.values.images,
        ...uploadedImages,
      ]);
    } catch (error) {
      setFeedback({
        severity: "error",
        message:
          error instanceof Error ? error.message : "Unable to upload product images.",
      });
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = [...formik.values.images];
    updatedImages.splice(index, 1);
    formik.setFieldValue("images", updatedImages);
  };

  return (
    <div className="w-full px-8 py-8">
      <form
        onSubmit={formik.handleSubmit}
        className="space-y-4 p-4"
      >
        {feedback && (
          <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
            {feedback.message}
          </Alert>
        )}
        <Grid2 container spacing={2}>
          {adminMode && (
            <Grid2 size={{ xs: 12 }}>
              <select
                required
                aria-label="Product seller"
                value={selectedSellerId}
                onChange={(event) => setSelectedSellerId(event.target.value)}
                className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-700 bg-white"
              >
                <option value="">Choose an active seller *</option>
                {adminSellers.map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.businessName || seller.sellerName} — {seller.email}
                  </option>
                ))}
              </select>
              {adminSellers.length === 0 && (
                <p className="mt-1 text-sm text-gray-500">
                  No active sellers are available. Approve a seller before adding products.
                </p>
              )}
            </Grid2>
          )}
          <Grid2 size={{ xs: 12 }}>
            <input
              type="file"
              accept="image/*"
              id="fileInput"
              multiple
              style={{ display: "none" }}
              onChange={handleImageChange}
            />

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="fileInput"
                className="relative w-24 h-24 shrink-0 cursor-pointer"
              >
                <span className="w-24 h-24 flex items-center justify-center p-3 border rounded-md border-gray-400">
                  <AddPhotoAlternateIcon className="text-gray-700" />
                </span>

                {uploadImage && (
                  <div className="absolute inset-0 w-24 h-24 flex justify-center items-center bg-white/70 rounded-md">
                    <CircularProgress size={25} />
                  </div>
                )}
              </label>

              {formik.values.images.map((image, index) => (
                <div
                  className="relative w-24 h-24 shrink-0"
                  key={index}
                >
                  <img
                    className="w-24 h-24 object-cover rounded-md border border-gray-300"
                    src={image}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <IconButton
                    onClick={() => handleRemoveImage(index)}
                    size="small"
                    color="error"
                    sx={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      backgroundColor: "white",
                      padding: "2px",
                      outline: "none",
                      "&:hover": {
                        backgroundColor: "white",
                      },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </div>
              ))}
            </div>
          </Grid2>

          <Grid2 size={{ xs: 12 }}>
            <input
              type="text"
              name="title"
              placeholder="Title *"
              required
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg outline-none focus:border-primary-color"
            />
          </Grid2>

          <Grid2 size={{ xs: 12 }}>
            <textarea
              name="description"
              placeholder="Description *"
              required
              maxLength={20000}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-32 border border-gray-300 rounded-md px-4 py-4 text-lg resize-none outline-none focus:border-primary-color"
            />
            <p className="text-right text-xs text-gray-500">
              {formik.values.description.length}/20000
            </p>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 3 }}>
            <input
              type="number"
              name="mrpPrice"
              placeholder="MRP Price *"
              required
              min="1"
              value={formik.values.mrpPrice}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg outline-none focus:border-primary-color"
            />
          </Grid2>

          <Grid2 size={{ xs: 12, md: 3 }}>
            <input
              type="number"
              name="sellingPrice"
              placeholder="Selling Price *"
              required
              min="1"
              value={formik.values.sellingPrice}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg outline-none focus:border-primary-color"
            />
          </Grid2>

          <Grid2 size={{ xs: 12, md: 3 }}>
            <input
              type="number"
              name="quantity"
              placeholder="Stock quantity *"
              value={formik.values.quantity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              required
              min="0"
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg outline-none focus:border-primary-color"
            />
          </Grid2>

          <Grid2 size={{ xs: 12, md: 3 }}>
            <select
              name="color"
              value={formik.values.color}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              required
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-500 bg-white outline-none focus:border-primary-color"
            >
              <option value="">Color *</option>
              {productColors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 3 }}>
            <select
              name="sizes"
              value={formik.values.sizes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-500 bg-white outline-none focus:border-primary-color"
            >
              <option value="">Sizes *</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 4 }}>
            <select
              name="category"
              value={formik.values.category}
              onChange={(event) => {
                formik.setFieldValue("category", event.target.value);
                formik.setFieldValue("category2", "");
                formik.setFieldValue("category3", "");
              }}
              onBlur={formik.handleBlur}
              required
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-500 bg-white outline-none focus:border-primary-color"
            >
              <option value="">Category *</option>

              {mainCategory.map((category) => (
                <option
                  key={category.categoryId}
                  value={category.categoryId}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 4 }}>
            <select
              name="category2"
              value={formik.values.category2}
              onChange={(event) => {
                formik.setFieldValue("category2", event.target.value);
                formik.setFieldValue("category3", "");
              }}
              onBlur={formik.handleBlur}
              required
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-500 bg-white outline-none focus:border-primary-color"
            >
              <option value="">Second category *</option>
              {categoryTwo
                .filter((category) => category.parentCategoryId === formik.values.category)
                .map((category) => (
                <option
                  key={category.categoryId}
                  value={category.categoryId}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 4 }}>
            <select
              name="category3"
              value={formik.values.category3}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              required
              disabled={!formik.values.category2}
              className="w-full h-14 border border-gray-300 rounded-md px-4 text-lg text-gray-500 bg-white outline-none focus:border-primary-color disabled:bg-gray-100"
            >
              <option value="">Third category *</option>
              {categoryThree
                .filter((category) => category.parentCategoryId === formik.values.category2)
                .map((category) => (
                <option
                  key={category.categoryId}
                  value={category.categoryId}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </Grid2>

          <Grid2 size={{ xs: 12 }}>
            <button
              type="submit"
              disabled={uploadImage || formik.isSubmitting}
              className="w-full h-14 rounded-md bg-primary-color text-white text-lg font-medium hover:opacity-90 transition"
            >
              {formik.isSubmitting ? "ADDING PRODUCT..." : "ADD PRODUCT"}
            </button>
          </Grid2>
        </Grid2>
      </form>
    </div>
  );
};

const AddProduct = () => {
  return <AddProductForm />;
};

export default AddProduct;