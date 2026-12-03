export const uploadToCloudinary = async (pics: File): Promise<string> => {
    const cloudName = "djb6wi76j";
    const uploadPreset = "shopora_products";

    if (!pics) {
        throw new Error("Choose an image before uploading.");
    }

    const data = new FormData();
    data.append("file", pics);
    data.append("upload_preset", uploadPreset);

    try {
        const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: "POST",
                body: data,
            }
        );
        const fileData: {
            secure_url?: unknown;
            url?: unknown;
            error?: { message?: string };
        } = await response.json();

        if (!response.ok) {
            throw new Error(fileData.error?.message || "Image upload failed.");
        }

        const imageUrl = fileData.secure_url || fileData.url;

        if (typeof imageUrl !== "string" || !/^https?:\/\//i.test(imageUrl)) {
            throw new Error("The image service returned an invalid image URL.");
        }

        return imageUrl;
    } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to upload the selected image.");
    }
};