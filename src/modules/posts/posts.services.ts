import type { PostsInsert } from "@/db/schema/posts.js";
import { postsRepository } from "./posts.repositories.js";
import { AppError } from "@/utils/app.error.js";
import type { TUPloadFileResponse } from "@/@types/express/index.js";
import { deleteImage, uploadImage } from "@/config/cloudinary.js";

export const createPostsServices = async (
  input: PostsInsert,
  image?: Express.Multer.File,
) => {
  let uploadResponse: TUPloadFileResponse | null = null;
  if (image) {
    uploadResponse = await uploadImage(image.buffer);
    if (!uploadResponse || !uploadResponse.public_id || !uploadResponse.url) {
      throw new AppError(
        500,
        "Failed to upload post banner image.",
        "ServerError",
      );
    }
  }

  const upload = await postsRepository.createPost({
    ...input,
    imageId: uploadResponse?.public_id,
    imgUrl: uploadResponse?.url,
  });
  if (!upload) {
    // remove the uploaded asset
    if (input.imageId) await deleteImage(input.imageId);
    throw new AppError(500, "Failed to create post.", "ServerError");
  }

  return upload;
};

export const getPostsServices = async (profileId: string) => {
  const posts = await postsRepository.getAllPosts(profileId);
  if (!posts || posts.length === 0) {
    return [];
  }

  return posts;
};

export const getPostByIdService = async (postId: string, profileId: string) => {
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "Post was not found", "NotFound");
  }

  return post;
};

export const updatePostService = async (
  profileId: string,
  data: {
    content: string;
    id: string;
    newImage?: Express.Multer.File;
  },
) => {
  // get the post
  const oldPost = await postsRepository.getPostByIdWithUserInfo(
    data.id,
    profileId,
  );
  if (!oldPost) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // logged in user must be the creator
  if (oldPost.authorId !== profileId) {
    throw new AppError(
      401,
      "You cannot update this post.",
      "AuthorizationError",
    );
  }

  // handle new banner upload
  let uploadResponse: TUPloadFileResponse | null = null;
  if (data.newImage) {
    uploadResponse = await uploadImage(data.newImage.buffer, oldPost.imageId);
    if (!uploadResponse || !uploadResponse.public_id || !uploadResponse.url) {
      throw new AppError(500, "Failed to upload new image.", "ServerError");
    }
  }

  const post = await postsRepository.updatePostByProfileId(data.id, profileId, {
    content: data.content,
    imgUrl: uploadResponse?.url,
    imageId: uploadResponse?.public_id,
  });
  if (!post) {
    // delete the updated image
    if (uploadResponse && uploadResponse.public_id) {
      await deleteImage(uploadResponse.public_id);
    }
    throw new AppError(500, "Post update failed", "ServerError");
  }

  return post;
};

export const deletePostService = async (profileId: string, postId: string) => {
  // get the post
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // logged in user must be the creator
  const creatorId = post.authorId;
  if (profileId !== creatorId) {
    throw new AppError(
      401,
      "You cannot delete this post",
      "AuthorizationError",
    );
  }

  // delete the post banner first
  if (post.imageId) {
    await deleteImage(post.imageId);
  }

  // delete the post record
  const result = await postsRepository.deletePost(postId, creatorId);
  return { isDeleted: !!result };
};
