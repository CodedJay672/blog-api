import swaggerJsdoc from "swagger-jsdoc";

const uuidParameter = (name, description) => ({
  name,
  in: "path",
  required: true,
  description,
  schema: { type: "string", format: "uuid" },
});

const stringParameter = (name, description) => ({
  name,
  in: "path",
  required: true,
  description,
  schema: { type: "string" },
});

const jsonBody = (schema, description = "Request payload") => ({
  required: true,
  description,
  content: {
    "application/json": {
      schema,
    },
  },
});

const multipartBody = (properties, required = [], description) => ({
  required: true,
  description,
  content: {
    "multipart/form-data": {
      schema: {
        type: "object",
        properties,
        ...(required.length > 0 ? { required } : {}),
      },
    },
  },
});

const jsonResponse = (description, schema = { type: "object" }) => ({
  description,
  content: {
    "application/json": {
      schema,
    },
  },
});

const emptyResponse = (description) => ({ description });

const errorResponses = {
  400: { $ref: "#/components/responses/BadRequest" },
  401: { $ref: "#/components/responses/Unauthorized" },
  403: { $ref: "#/components/responses/Forbidden" },
  404: { $ref: "#/components/responses/NotFound" },
  409: { $ref: "#/components/responses/Conflict" },
  429: { $ref: "#/components/responses/TooManyRequests" },
  500: { $ref: "#/components/responses/ServerError" },
};

const endpoint = (
  tag,
  summary,
  {
    auth = true,
    description,
    parameters = [],
    requestBody,
    responses = {},
  } = {},
) => ({
  tags: [tag],
  summary,
  ...(description ? { description } : {}),
  ...(auth ? { security: [{ bearerAuth: [] }] } : {}),
  ...(parameters.length > 0 ? { parameters } : {}),
  ...(requestBody ? { requestBody } : {}),
  responses: { ...errorResponses, ...responses },
});

const paths = {
  "/auth/register": {
    post: endpoint("Authentication", "Register a user", {
      auth: false,
      requestBody: jsonBody(
        {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: {
              type: "string",
              format: "password",
              minLength: 8,
              description:
                "Must contain lowercase, uppercase, numeric, and symbol characters.",
            },
          },
        },
        "Creates a user and starts registration email verification.",
      ),
      responses: {
        200: jsonResponse("User registration result.", {
          $ref: "#/components/schemas/RegistrationResult",
        }),
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    }),
  },
  "/auth/verify-otp": {
    post: endpoint("Authentication", "Verify a registration OTP", {
      auth: false,
      parameters: [
        {
          name: "userId",
          in: "query",
          required: true,
          schema: { type: "string", format: "uuid" },
        },
        {
          name: "purpose",
          in: "query",
          required: true,
          schema: { type: "string", enum: ["registration"] },
        },
      ],
      requestBody: jsonBody({
        type: "object",
        required: ["otp"],
        properties: {
          otp: { type: "string", pattern: "^\\d{6}$", example: "123456" },
        },
      }),
      responses: {
        200: jsonResponse("OTP verification result.", {
          $ref: "#/components/schemas/OtpVerificationResult",
        }),
      },
    }),
  },
  "/auth/forgot-password": {
    post: endpoint("Authentication", "Request a password reset link", {
      auth: false,
      description:
        "Queues a one-time reset link when the email belongs to an account. The link adds the token as a query parameter to PASSWORD_RESET_URL. Always returns the same generic response to avoid exposing account existence.",
      requestBody: jsonBody({
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email" },
        },
      }),
      responses: {
        200: jsonResponse("Generic response for all valid email addresses.", {
          type: "object",
          properties: {
            message: {
              type: "string",
              example:
                "If an account exists for this email, a password reset link has been sent.",
            },
          },
        }),
      },
    }),
  },
  "/auth/reset-password": {
    post: endpoint("Authentication", "Reset a password", {
      auth: false,
      description:
        "Consumes a one-time reset token, changes the password, and revokes existing refresh-token sessions. Tokens expire after one hour.",
      requestBody: jsonBody({
        type: "object",
        required: ["token", "password"],
        properties: {
          token: {
            type: "string",
            pattern: "^[A-Za-z0-9_-]{43}$",
          },
          password: {
            type: "string",
            format: "password",
            minLength: 8,
            description:
              "Must contain lowercase, uppercase, numeric, and symbol characters.",
          },
        },
      }),
      responses: {
        200: jsonResponse("Password reset result.", {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Password has been reset successfully.",
            },
          },
        }),
        400: { $ref: "#/components/responses/BadRequest" },
      },
    }),
  },
  "/auth/login": {
    post: endpoint("Authentication", "Log in", {
      auth: false,
      description:
        "Sets the access and refresh token cookies. For browser clients, send subsequent requests with credentials enabled.",
      requestBody: jsonBody({
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", format: "password" },
        },
      }),
      responses: {
        200: jsonResponse("Authenticated user. Auth tokens are set as cookies.", {
          $ref: "#/components/schemas/PublicUser",
        }),
      },
    }),
  },
  "/auth/logout": {
    post: endpoint("Authentication", "Log out", {
      auth: false,
      description:
        "Requires both auth cookies. Cookie names are configured by ACCESS_TOKEN_NAME and REFRESH_TOKEN_NAME.",
      responses: {
        200: jsonResponse("Session ended.", {
          type: "object",
          properties: { message: { type: "string", example: "Logged out successfully." } },
        }),
        403: { $ref: "#/components/responses/Forbidden" },
      },
    }),
  },
  "/otp/request-otp": {
    get: endpoint("Authentication", "Request a registration OTP", {
      auth: false,
      parameters: [
        {
          name: "userId",
          in: "query",
          required: true,
          schema: { type: "string", format: "uuid" },
        },
        {
          name: "purpose",
          in: "query",
          required: true,
          schema: { type: "string", enum: ["registration"] },
        },
      ],
      responses: {
        200: jsonResponse("OTP request result.", {
          type: "object",
          properties: { otpCreated: { type: "boolean" } },
        }),
      },
    }),
  },
  "/refresh-token/": {
    get: endpoint("Authentication", "Refresh auth tokens", {
      auth: false,
      description:
        "Uses the refresh token cookie and sets renewed access and refresh token cookies. Cookie names are configured by REFRESH_TOKEN_NAME and ACCESS_TOKEN_NAME.",
      responses: {
        200: jsonResponse("Authenticated user; renewed tokens are set as cookies.", {
          $ref: "#/components/schemas/PublicUser",
        }),
      },
    }),
  },
  "/posts/create": {
    post: endpoint("Posts", "Create a post", {
      requestBody: multipartBody(
        {
          content: { type: "string", minLength: 1 },
          banner: { type: "string", format: "binary", description: "Optional post banner image." },
        },
        ["content"],
      ),
      responses: {
        201: jsonResponse("Created post.", { $ref: "#/components/schemas/Post" }),
      },
    }),
  },
  "/posts/": {
    get: endpoint("Posts", "List posts", {
      description: "Returns posts for the authenticated profile.",
      responses: {
        200: jsonResponse("Post list.", {
          type: "array",
          items: { $ref: "#/components/schemas/Post" },
        }),
      },
    }),
  },
  "/posts/{id}": {
    get: endpoint("Posts", "Get a post", {
      parameters: [uuidParameter("id", "Post ID.")],
      responses: {
        200: jsonResponse("Post details.", { $ref: "#/components/schemas/Post" }),
      },
    }),
    delete: endpoint("Posts", "Delete a post", {
      parameters: [uuidParameter("id", "Post ID.")],
      responses: {
        200: jsonResponse("Deletion result.", {
          type: "object",
          properties: { isDeleted: { type: "boolean" } },
        }),
      },
    }),
  },
  "/posts/{id}/update": {
    put: endpoint("Posts", "Update a post", {
      parameters: [uuidParameter("id", "Post ID.")],
      requestBody: multipartBody(
        {
          content: { type: "string", minLength: 1 },
          banner: { type: "string", format: "binary", description: "Optional replacement banner image." },
        },
        ["content"],
      ),
      responses: {
        200: jsonResponse("Updated post.", { $ref: "#/components/schemas/Post" }),
      },
    }),
  },
  "/profile/create": {
    post: endpoint("Profiles", "Create a profile", {
      requestBody: multipartBody(
        {
          firstName: { type: "string" },
          lastName: { type: "string" },
          username: { type: "string" },
          profile_img: { type: "string", format: "binary", description: "Optional profile image." },
        },
        ["firstName", "lastName", "username"],
      ),
      responses: {
        201: jsonResponse("Created profile.", { $ref: "#/components/schemas/Profile" }),
      },
    }),
  },
  "/profile/update": {
    patch: endpoint("Profiles", "Update the authenticated profile", {
      description:
        "Send multipart/form-data. At least one of firstName, lastName, or username is required; profile_img may be included to replace the image.",
      requestBody: multipartBody({
        firstName: { type: "string" },
        lastName: { type: "string" },
        username: { type: "string" },
        profile_img: { type: "string", format: "binary" },
      }),
      responses: {
        200: jsonResponse("Updated profile.", { $ref: "#/components/schemas/Profile" }),
      },
    }),
  },
  "/profile/me": {
    get: endpoint("Profiles", "Get the authenticated profile", {
      responses: {
        200: jsonResponse("Profile details.", { $ref: "#/components/schemas/Profile" }),
      },
    }),
    delete: endpoint("Profiles", "Delete the authenticated account and profile", {
      responses: { 204: emptyResponse("Account and profile deleted.") },
    }),
  },
  "/profile/{username}/info": {
    get: endpoint("Profiles", "Get a profile by username", {
      parameters: [stringParameter("username", "Profile username.")],
      responses: {
        200: jsonResponse("Profile details.", { $ref: "#/components/schemas/Profile" }),
      },
    }),
  },
  "/likes/{id}/like-post": {
    post: endpoint("Likes", "Like a post", {
      parameters: [uuidParameter("id", "Post ID.")],
      responses: {
        201: jsonResponse("Created like.", { type: "object", additionalProperties: true }),
      },
    }),
  },
  "/likes/{id}/unlike-post": {
    delete: endpoint("Likes", "Unlike a post", {
      parameters: [uuidParameter("id", "Post ID.")],
      responses: {
        200: jsonResponse("Like removal result.", { type: "object", additionalProperties: true }),
      },
    }),
  },
  "/comments/{postId}/all": {
    get: endpoint("Comments", "List comments on a post", {
      parameters: [uuidParameter("postId", "Post ID.")],
      responses: {
        200: jsonResponse("Comments for the post.", {
          type: "array",
          items: { $ref: "#/components/schemas/Comment" },
        }),
      },
    }),
  },
  "/comments/{commentId}/info": {
    get: endpoint("Comments", "Get a comment", {
      parameters: [uuidParameter("commentId", "Comment ID.")],
      responses: {
        200: jsonResponse("Comment details.", { $ref: "#/components/schemas/Comment" }),
      },
    }),
  },
  "/comments/{id}/create-comment": {
    post: endpoint("Comments", "Create a comment on a post", {
      parameters: [uuidParameter("id", "Parent post ID.")],
      requestBody: jsonBody({
        type: "object",
        required: ["content"],
        properties: {
          content: { type: "string", minLength: 1 },
          imgUrl: { type: "string", format: "uri", description: "Optional comment image URL." },
        },
      }),
      responses: {
        201: jsonResponse("Created comment.", { $ref: "#/components/schemas/Comment" }),
      },
    }),
  },
  "/comments/{id}/update-comment": {
    put: endpoint("Comments", "Update a comment", {
      description: "The path id is the comment ID.",
      parameters: [uuidParameter("id", "Comment ID.")],
      requestBody: jsonBody({
        type: "object",
        required: ["content"],
        properties: {
          content: { type: "string", minLength: 1 },
          imgUrl: { type: "string", description: "Optional image URL." },
        },
      }),
      responses: {
        200: jsonResponse("Updated comment.", { $ref: "#/components/schemas/Comment" }),
      },
    }),
  },
  "/comments/{commentId}/delete-comment": {
    delete: endpoint("Comments", "Delete a comment", {
      parameters: [uuidParameter("commentId", "Comment ID.")],
      responses: { 204: emptyResponse("Comment deleted.") },
    }),
  },
  "/bookmarks/": {
    get: endpoint("Bookmarks", "List the authenticated user's bookmarks", {
      responses: {
        200: jsonResponse("Bookmarked posts.", {
          type: "array",
          items: { $ref: "#/components/schemas/Bookmark" },
        }),
      },
    }),
  },
  "/bookmarks/{postId}/add": {
    post: endpoint("Bookmarks", "Bookmark a post", {
      parameters: [uuidParameter("postId", "Post ID.")],
      responses: {
        201: jsonResponse("Created bookmark.", { $ref: "#/components/schemas/Bookmark" }),
      },
    }),
  },
  "/bookmarks/{postId}/remove": {
    delete: endpoint("Bookmarks", "Remove a bookmark", {
      parameters: [uuidParameter("postId", "Post ID.")],
      responses: { 204: emptyResponse("Bookmark removed.") },
    }),
  },
  "/bookmarks/{postId}": {
    get: endpoint("Bookmarks", "Get a bookmark by post ID", {
      parameters: [uuidParameter("postId", "Post ID.")],
      responses: {
        200: jsonResponse("Bookmark details.", { $ref: "#/components/schemas/Bookmark" }),
      },
    }),
  },
  "/follow/{username}/add": {
    post: endpoint("Follows", "Follow a user", {
      parameters: [stringParameter("username", "Username to follow.")],
      responses: {
        200: jsonResponse("Follow result.", {
          type: "object",
          properties: { success: { type: "boolean" } },
        }),
      },
    }),
  },
  "/follow/all/followers": {
    get: endpoint("Follows", "List followers", {
      responses: {
        200: jsonResponse("Followers.", {
          type: "array",
          items: { $ref: "#/components/schemas/Profile" },
        }),
      },
    }),
  },
  "/follow/all/following": {
    get: endpoint("Follows", "List followed users", {
      responses: {
        200: jsonResponse("Followed users.", {
          type: "array",
          items: { $ref: "#/components/schemas/Profile" },
        }),
      },
    }),
  },
  "/follow/{username}/remove": {
    delete: endpoint("Follows", "Unfollow a user", {
      parameters: [stringParameter("username", "Username to unfollow.")],
      responses: {
        200: jsonResponse("Unfollow result.", {
          type: "object",
          properties: { success: { type: "boolean" } },
        }),
      },
    }),
  },
  "/comment-likes/{postId}/like": {
    post: endpoint("Comment likes", "Like a comment", {
      description:
        "The route parameter is named postId but must contain the comment UUID.",
      parameters: [uuidParameter("postId", "Comment ID (despite the parameter name).")],
      responses: {
        200: jsonResponse("Created comment like.", { type: "object", additionalProperties: true }),
      },
    }),
  },
  "/comment-likes/{postId}/unlike": {
    delete: endpoint("Comment likes", "Unlike a comment", {
      description:
        "The route parameter is named postId but must contain the comment UUID.",
      parameters: [uuidParameter("postId", "Comment ID (despite the parameter name).")],
      responses: {
        200: jsonResponse("Comment unlike result.", { type: "object", additionalProperties: true }),
      },
    }),
  },
  "/notifications/": {
    get: endpoint("Notifications", "List notifications", {
      parameters: [
        {
          name: "limit",
          in: "query",
          required: false,
          description: "Maximum number of notifications (defaults to 20).",
          schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        },
        {
          name: "offset",
          in: "query",
          required: false,
          description: "Number of notifications to skip (defaults to 0).",
          schema: { type: "integer", minimum: 0, maximum: 1000000, default: 0 },
        },
      ],
      responses: {
        200: jsonResponse("Notifications and pagination metadata.", {
          $ref: "#/components/schemas/NotificationPage",
        }),
      },
    }),
  },
  "/notifications/{notificationId}/read": {
    patch: endpoint("Notifications", "Mark a notification as read", {
      parameters: [uuidParameter("notificationId", "Notification ID.")],
      responses: {
        200: jsonResponse("Updated notification state.", {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            state: { type: "string", enum: ["read"] },
            updatedAt: { type: "string", format: "date-time" },
          },
        }),
      },
    }),
  },
  "/health/": {
    get: endpoint("Health", "Check API health", {
      auth: false,
      responses: {
        200: jsonResponse("API is responding.", {
          type: "object",
          properties: { message: { type: "string", example: "Welcome to the Blog API" } },
        }),
      },
    }),
  },
  "/health/ready": {
    get: endpoint("Health", "Check database readiness", {
      auth: false,
      responses: {
        200: jsonResponse("Database is reachable.", {
          type: "object",
          properties: { message: { type: "string", example: "Database is reachable" } },
        }),
      },
    }),
  },
};

const errorSchema = {
  type: "object",
  properties: {
    status: { type: "string" },
    message: { type: "string" },
    details: {},
  },
};

const errorResponse = (description) => ({
  description,
  content: {
    "application/json": {
      schema: errorSchema,
    },
  },
});

const definition = {
  openapi: "3.0.3",
  info: {
    title: "blog API",
    version: "1.0.0",
    description:
      "HTTP API for authentication, profiles, posts, comments, social interactions, bookmarks, and notifications. Protected routes accept the configured HttpOnly access-token cookie or an Authorization: Bearer <access-token> header. Login and token refresh set the auth cookies.",
  },
  servers: [{ url: "/", description: "Current API host" }],
  tags: [
    { name: "Authentication" },
    { name: "Posts" },
    { name: "Profiles" },
    { name: "Likes" },
    { name: "Comments" },
    { name: "Bookmarks" },
    { name: "Follows" },
    { name: "Comment likes" },
    { name: "Notifications" },
    { name: "Health" },
  ],
  paths,
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Optional alternative to the configured HttpOnly access-token cookie. Login and refresh set auth cookies.",
      },
    },
    schemas: {
      PublicUser: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          email: { type: "string", format: "email" },
          isVerified: { type: "boolean" },
        },
      },
      RegistrationResult: {
        allOf: [
          { $ref: "#/components/schemas/PublicUser" },
          {
            type: "object",
            properties: { otpCreated: { type: "boolean" } },
          },
        ],
      },
      OtpVerificationResult: {
        type: "object",
        properties: {
          user: { $ref: "#/components/schemas/PublicUser" },
          isVerified: { type: "boolean" },
        },
      },
      Profile: {
        type: "object",
        description: "Profile and associated public user data.",
        properties: {
          id: { type: "string", format: "uuid" },
          firstName: { type: "string" },
          lastName: { type: "string" },
          username: { type: "string", nullable: true },
          imgUrl: { type: "string", format: "uri", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
          user: { $ref: "#/components/schemas/PublicUser" },
        },
        additionalProperties: true,
      },
      Post: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          content: { type: "string" },
          imgUrl: { type: "string", format: "uri", nullable: true },
          authorId: { type: "string", format: "uuid" },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
        additionalProperties: true,
      },
      Comment: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          content: { type: "string" },
          author: { type: "string", format: "uuid" },
          imgUrl: { type: "string", format: "uri", nullable: true },
          parentId: { type: "string", format: "uuid", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
        additionalProperties: true,
      },
      Bookmark: {
        type: "object",
        properties: {
          postId: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
        additionalProperties: true,
      },
      NotificationPage: {
        type: "object",
        properties: {
          notifications: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                type: { type: "string", enum: ["follow", "like", "comment"] },
                state: { type: "string", enum: ["read", "unread"] },
                createdAt: { type: "string", format: "date-time" },
                actor: { $ref: "#/components/schemas/Profile" },
                post: { $ref: "#/components/schemas/Post" },
                comment: { $ref: "#/components/schemas/Comment" },
              },
            },
          },
          pagination: {
            type: "object",
            properties: {
              limit: { type: "integer" },
              offset: { type: "integer" },
              hasMore: { type: "boolean" },
            },
          },
        },
      },
    },
    responses: {
      BadRequest: errorResponse("Invalid request or validation failure."),
      Unauthorized: errorResponse("Authentication failed or access token missing."),
      Forbidden: errorResponse("Request is forbidden or session is invalid."),
      NotFound: errorResponse("Requested resource was not found."),
      Conflict: errorResponse("Request conflicts with existing state."),
      TooManyRequests: errorResponse("Rate limit exceeded."),
      ServerError: errorResponse("Unexpected server or dependency error."),
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition,
  apis: [],
});
