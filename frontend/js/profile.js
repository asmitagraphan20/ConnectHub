const PROFILE_API = "http://localhost:5000/api";

const token = localStorage.getItem("token");

// ======================================
// LOAD PROFILE
// ======================================

async function loadProfile() {

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch(
            `${PROFILE_API}/users/profile`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile");
        }

        const user = data.user || data;

        document.getElementById("profileName").textContent = user.name;
        document.getElementById("profileEmail").textContent = user.email;
        document.getElementById("profileBio").textContent =
            user.bio || "No bio added";

        document.getElementById("name").value = user.name || "";
        document.getElementById("bio").value = user.bio || "";
        document.getElementById("profile_image").value =
            user.profile_image || "";

        if (user.profile_image) {
            document.getElementById("profileImage").src =
                user.profile_image;
        }

        loadFollowCounts(user.id);
        loadMyPosts(user.id);

    } catch (error) {

        console.error(error);
        document.getElementById("message").textContent = error.message;

    }
}


// ======================================
// UPDATE PROFILE
// ======================================

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    profileForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = document.getElementById("name").value;
        const bio = document.getElementById("bio").value;
        const profile_image =
            document.getElementById("profile_image").value;

        const message = document.getElementById("message");

        try {

            const response = await fetch(
                `${PROFILE_API}/users/update-profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name,
                        bio,
                        profile_image
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed");
            }

            message.style.color = "green";
            message.textContent = "Profile updated successfully!";

            loadProfile();

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

        }

    });

}


// ======================================
// FOLLOW COUNTS
// ======================================

async function loadFollowCounts(userId) {

    try {

        const response = await fetch(
            `${PROFILE_API}/followers/count/${userId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load counts");
        }

        document.getElementById("followCounts").textContent =
            `Followers: ${data.followers} | Following: ${data.following}`;

    } catch (error) {

        console.error(error);

    }
}


// ======================================
// LOAD ONLY MY POSTS
// ======================================

async function loadMyPosts(userId) {

    const container = document.getElementById("myPostsContainer");

    if (!container) return;

    try {

        const response = await fetch(
            `${PROFILE_API}/posts/user/${userId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load posts");
        }

        const posts = Array.isArray(data)
            ? data
            : data.posts || data.data || [];

        // DISPLAY TOTAL MY POSTS
        document.getElementById("myPostCount").textContent =
            `${posts.length} ${posts.length === 1 ? "Post" : "Posts"}`;


        container.innerHTML = "";

        if (posts.length === 0) {

            container.innerHTML =
                "<p>You have not created any posts yet.</p>";

            return;
        }

        posts.forEach(post => {

            // POST CARD
            const postCard = document.createElement("div");
            postCard.className = "post-card";


            // POST CONTENT
            const content = document.createElement("p");
            content.textContent = post.content || "";

            postCard.appendChild(content);


            // POST IMAGE
            if (post.image) {

                const image = document.createElement("img");

                image.src = post.image;
                image.alt = "Post image";

                postCard.appendChild(image);

            }


            // POST DATE
            const date = document.createElement("small");

            date.textContent = post.created_at
                ? new Date(post.created_at).toLocaleString()
                : "";

            postCard.appendChild(date);

            // ======================================
            // DELETE MY POST BUTTON
            // ======================================

            const deleteButton = document.createElement("button");

            deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i> Delete';
            deleteButton.className = "delete-post-btn";

            deleteButton.addEventListener("click", async () => {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this post?"
                );

                if (!confirmDelete) {
                    return;
                }

                try {

                    deleteButton.disabled = true;
                    deleteButton.textContent = "Deleting...";

                    const response = await fetch(
                        `${PROFILE_API}/posts/delete/${post.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to delete post");
                    }

                    // Remove post from profile
                    postCard.remove();

                    // Update total post count
                    const remainingPosts =
                        container.querySelectorAll(".post-card").length;

                    document.getElementById("myPostCount").textContent =
                        `${remainingPosts} ${remainingPosts === 1 ? "Post" : "Posts"}`;

                    alert("Post deleted successfully!");

                    // Show message if no posts remain
                    if (remainingPosts === 0) {
                        container.innerHTML =
                            "<p>You have not created any posts yet.</p>";
                    }

                } catch (error) {

                    console.error("Delete Post Error:", error);
                    alert(error.message);

                    deleteButton.disabled = false;
                    deleteButton.innerHTML =
                        '<i class="fa-solid fa-trash"></i> Delete';

                }

            });

            postCard.appendChild(deleteButton);            

            // ======================================
            // LIKE SECTION
            // ======================================

            const likeSection = document.createElement("div");
            likeSection.className = "like-section";

            const likeButton = document.createElement("button");

            likeButton.textContent = "❤️ Like";

            const likeCount = document.createElement("span");

            likeCount.textContent = "0 Likes";

            likeSection.appendChild(likeButton);
            likeSection.appendChild(likeCount);

            postCard.appendChild(likeSection);


            // LOAD LIKE COUNT
            async function updateLikeCount() {

                try {

                    const response = await fetch(
                        `${PROFILE_API}/likes/count/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message);
                    }

                    const totalLikes = Number(data.total_likes) || 0;

                    likeCount.textContent =
                        `${totalLikes} ${totalLikes === 1 ? "Like" : "Likes"}`;

                } catch (error) {

                    console.error("Like Count Error:", error);

                }

            }


            // CHECK WHETHER CURRENT USER LIKED THE POST
            async function checkLikeStatus() {

                try {

                    const response = await fetch(
                        `${PROFILE_API}/likes/check/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message);
                    }

                    if (data.liked) {

                        likeButton.textContent = "💔 Unlike";
                        likeButton.classList.add("liked");

                    } else {

                        likeButton.textContent = "❤️ Like";
                        likeButton.classList.remove("liked");

                    }

                } catch (error) {

                    console.error("Like Status Error:", error);

                }

            }


            // LIKE / UNLIKE BUTTON
            likeButton.addEventListener("click", async () => {

                try {

                    likeButton.disabled = true;

                    const checkResponse = await fetch(
                        `${PROFILE_API}/likes/check/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const checkData = await checkResponse.json();

                    if (!checkResponse.ok) {
                        throw new Error(checkData.message);
                    }

                    let response;

                    if (checkData.liked) {

                        response = await fetch(
                            `${PROFILE_API}/likes/unlike/${post.id}`,
                            {
                                method: "DELETE",
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                }
                            }
                        );

                    } else {

                        response = await fetch(
                            `${PROFILE_API}/likes/like/${post.id}`,
                            {
                                method: "POST",
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                }
                            }
                        );

                    }

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || "Like action failed");
                    }

                    await updateLikeCount();
                    await checkLikeStatus();

                } catch (error) {

                    console.error("Like Error:", error);
                    alert(error.message);

                } finally {

                    likeButton.disabled = false;

                }

            });


            // INITIALIZE LIKE DATA
            updateLikeCount();
            checkLikeStatus();


            // ======================================
            // COMMENT SECTION
            // ======================================

            const commentSection = document.createElement("div");
            commentSection.className = "comment-section";


            // VIEW / HIDE COMMENTS BUTTON
            const viewCommentsButton = document.createElement("button");

            viewCommentsButton.textContent = "View Comments";


            // COMMENTS CONTAINER
            const commentsContainer = document.createElement("div");

            commentsContainer.className = "comments-container";
            commentsContainer.style.display = "none";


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

                    const commentResponse = await fetch(
                        `${PROFILE_API}/comments/post/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const commentData = await commentResponse.json();

                    if (!commentResponse.ok) {
                        throw new Error(
                            commentData.message || "Unable to load comments"
                        );
                    }

                    const comments = Array.isArray(commentData)
                        ? commentData
                        : commentData.comments || commentData.data || [];

                    commentsContainer.innerHTML = "";

                    if (comments.length === 0) {

                        commentsContainer.textContent = "No comments yet.";

                        return;
                    }

                    // DISPLAY EACH COMMENT
                    comments.forEach(comment => {

                        const commentElement =
                            document.createElement("p");

                        commentElement.textContent =
                            `${comment.name || "User"}: ${comment.comment || ""}`;

                        commentsContainer.appendChild(commentElement);

                    });

                } catch (error) {

                    console.error("Comment Error:", error);

                    commentsContainer.textContent =
                        "Unable to load comments.";

                }

            }


            // ADD ELEMENTS
            commentSection.appendChild(viewCommentsButton);

            commentSection.appendChild(commentsContainer);

            postCard.appendChild(commentSection);


            // ADD POST TO PROFILE
            container.appendChild(postCard);


            // LOAD COMMENTS
            loadComments();

        });

    } catch (error) {

        console.error("My Posts Error:", error);

        container.innerHTML = "<p>Unable to load your posts.</p>";

    }

}


// ======================================
// INITIALIZE PROFILE
// ======================================

loadProfile();