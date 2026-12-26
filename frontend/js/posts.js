const API_BASE_URL = "http://localhost:5000/api";

async function loadPosts() {

    const token = localStorage.getItem("token");
    const container = document.getElementById("postsContainer");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/posts/all`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        console.log("Backend Response:", data);

        if (!response.ok) {
            throw new Error(data.message || "Unable to load posts");
        }

        // Extract posts from backend response
        let posts = Array.isArray(data)
            ? data
            : data.posts || data.data || [];

        // GET LOGGED-IN USER
        const currentUser = JSON.parse(localStorage.getItem("user"));

        // HIDE OWN POSTS FROM HOME PAGE
        if (currentUser) {
            posts = posts.filter(post =>
                Number(post.user_id) !== Number(currentUser.id)
            );
        }

        if (!Array.isArray(posts)) {
            throw new Error("Invalid posts response from backend");
        }

        if (posts.length === 0) {
            container.innerHTML = "<p>No posts available. Create your first post!</p>";
            return;
        }

        container.innerHTML = "";

        posts.forEach(post => {

            const postCard = document.createElement("div");
            postCard.className = "post-card";

            // POST AUTHOR INFORMATION
            const postHeader = document.createElement("div");
            postHeader.className = "post-author";

            // PROFILE IMAGE
            const authorImage = document.createElement("img");

            authorImage.src =
                post.profile_image || "https://placehold.co/100x100?text=User";

            authorImage.alt = post.name || "User";
            authorImage.className = "post-author-image";

            authorImage.onerror = function () {
                this.src = "https://placehold.co/100x100?text=User";
            };

            // AUTHOR NAME
            const authorName = document.createElement("h3");

            authorName.textContent = post.name || "Unknown User";

            // CLICK TO OPEN PROFILE
            function openAuthorProfile() {
                window.location.href = `user-profile.html?id=${post.user_id}`;
            }

            authorImage.addEventListener("click", openAuthorProfile);
            authorName.addEventListener("click", openAuthorProfile);

            authorName.style.cursor = "pointer";

            postHeader.appendChild(authorImage);
            postHeader.appendChild(authorName);

            // FOLLOW / UNFOLLOW BUTTON
            const followButton = document.createElement("button");
            followButton.className = "feed-follow-btn";
            followButton.textContent = "Follow";

            // Get logged-in user
            const currentUser = JSON.parse(localStorage.getItem("user"));

            // Hide button on own posts
            if (currentUser && Number(currentUser.id) === Number(post.user_id)) {

                followButton.style.display = "none";

            } else {

                // CHECK FOLLOW STATUS
                async function checkFollowStatus() {

                    try {

                        const response = await fetch(
                            `${API_BASE_URL}/followers/check/${post.user_id}`,
                            {
                                headers: {
                                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                                }
                            }
                        );

                        const data = await response.json();

                        if (!response.ok) {
                            throw new Error(data.message || "Unable to check follow status");
                        }

                        followButton.textContent =
                            data.isFollowing ? "Following" : "Follow";

                        followButton.classList.toggle("following", data.isFollowing);

                    } catch (error) {
                        console.error("Follow Status Error:", error);
                    }

                }

                checkFollowStatus();

                // FOLLOW / UNFOLLOW CLICK
                followButton.addEventListener("click", async () => {

                    const isFollowing = followButton.textContent === "Following";

                    const url = isFollowing
                        ? `${API_BASE_URL}/followers/unfollow/${post.user_id}`
                        : `${API_BASE_URL}/followers/follow/${post.user_id}`;

                    try {

                        followButton.disabled = true;

                        const response = await fetch(url, {
                            method: isFollowing ? "DELETE" : "POST",
                            headers: {
                                "Authorization": `Bearer ${localStorage.getItem("token")}`
                            }
                        });

                        const data = await response.json();

                        if (!response.ok) {
                            throw new Error(data.message || "Follow action failed");
                        }

                        followButton.textContent =
                            isFollowing ? "Follow" : "Following";

                        followButton.classList.toggle("following", !isFollowing);

                    } catch (error) {

                        alert(error.message);
                        console.error(error);

                    } finally {

                        followButton.disabled = false;

                    }

                });

            }

            postHeader.appendChild(followButton);

            postCard.appendChild(postHeader);



            // POST CONTENT
            const content = document.createElement("p");
            content.textContent = post.content || "";

            postCard.appendChild(content);

            if (post.image) {
                const image = document.createElement("img");
                image.src = post.image;
                image.alt = "Post image";
                postCard.appendChild(image);
            }

            const date = document.createElement("small");
            date.textContent = new Date(post.created_at).toLocaleString();

            postCard.appendChild(date);

            container.appendChild(postCard);

            // LIKE BUTTON
            const likeButton = document.createElement("button");
            likeButton.textContent = "❤️ Like";

            const likeCount = document.createElement("span");
            likeCount.style.marginLeft = "10px";

            async function updateLikeCount() {
                try {
                    const response = await fetch(
                        `${API_BASE_URL}/likes/count/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${localStorage.getItem("token")}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to load likes");
                    }

                    likeCount.textContent = `❤️ ${data.total_likes} Likes`;

                } catch (error) {
                    console.error("Like Count Error:", error);
                    likeCount.textContent = "❤️ 0 Likes";
                }
            }

            likeButton.addEventListener("click", async () => {

                try {
                    const checkResponse = await fetch(
                        `${API_BASE_URL}/likes/check/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${localStorage.getItem("token")}`
                            }
                        }
                    );

                    const checkData = await checkResponse.json();

                    const url = checkData.liked
                        ? `${API_BASE_URL}/likes/unlike/${post.id}`
                        : `${API_BASE_URL}/likes/like/${post.id}`;

                    const method = checkData.liked ? "DELETE" : "POST";

                    const response = await fetch(url, {
                        method,
                        headers: {
                            "Authorization": `Bearer ${localStorage.getItem("token")}`
                        }
                    });

                    if (!response.ok) {
                        throw new Error("Unable to update like");
                    }

                    await updateLikeCount();

                    likeButton.textContent = checkData.liked
                        ? "❤️ Like"
                        : "💔 Unlike";

                } catch (error) {
                    console.error(error);
                    alert(error.message);
                }

            });

            postCard.appendChild(likeButton);
            postCard.appendChild(likeCount);

            updateLikeCount();

            // COMMENT SECTION

            const commentSection = document.createElement("div");
            commentSection.className = "comment-section";

            const commentInput = document.createElement("input");
            commentInput.type = "text";
            commentInput.placeholder = "Write a comment...";

            const commentButton = document.createElement("button");
            commentButton.textContent = "Comment";

            const commentsContainer = document.createElement("div");
            commentsContainer.className = "comments-container";
            commentsContainer.style.display = "none";

            // VIEW / HIDE COMMENTS BUTTON
            const viewCommentsButton = document.createElement("button");
            viewCommentsButton.textContent = "View Comments";

            viewCommentsButton.addEventListener("click", () => {

                if (commentsContainer.style.display === "none") {

                    commentsContainer.style.display = "block";
                    viewCommentsButton.textContent = "Hide Comments";

                } else {

                    commentsContainer.style.display = "none";
                    viewCommentsButton.textContent = "View Comments";

                }

            });

            // LOAD COMMENTS
            async function loadComments() {

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/comments/post/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${localStorage.getItem("token")}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to load comments");
                    }

                    const comments = Array.isArray(data)
                        ? data
                        : data.comments || data.data || [];

                    commentsContainer.innerHTML = "";

                    comments.forEach(comment => {

                        const commentElement = document.createElement("p");

                        commentElement.textContent =
                            `${comment.name}: ${comment.comment}`;

                        commentsContainer.appendChild(commentElement);

                    });

                } catch (error) {
                    console.error("Comment Error:", error);
                }
            }

            // ADD COMMENT
            commentButton.addEventListener("click", async () => {

                const comment = commentInput.value.trim();

                if (!comment) {
                    alert("Please enter a comment.");
                    return;
                }

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/comments/add/${post.id}`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${localStorage.getItem("token")}`
                            },
                            body: JSON.stringify({ comment })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to add comment");
                    }

                    commentInput.value = "";

                    loadComments();

                } catch (error) {
                    alert(error.message);
                }

            });

            commentSection.appendChild(commentInput);
            commentSection.appendChild(commentButton);
            commentSection.appendChild(viewCommentsButton);
            commentSection.appendChild(commentsContainer);

            postCard.appendChild(commentSection);

            loadComments();

        });

        

    } catch (error) {
        container.textContent = error.message;
        console.error("Posts Error:", error);
    }
}

// CREATE NEW POST

const postForm = document.getElementById("postForm");

if (postForm) {

    postForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const content = document.getElementById("content").value;
        const image = document.getElementById("image").value;

        const message = document.getElementById("message");

        try {

            const response = await fetch(`${API_BASE_URL}/posts/create`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    content,
                    image
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create post");
            }

            message.style.color = "green";
            message.textContent = "Post created successfully!";

            postForm.reset();

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

        }

    });

}

loadPosts();