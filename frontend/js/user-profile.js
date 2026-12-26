// USER PROFILE PAGE

const API_BASE_URL = "http://localhost:5000/api";

const params = new URLSearchParams(window.location.search);
const userId = params.get("id");

const token = localStorage.getItem("token");


// ======================================
// INITIALIZE PAGE
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    loadOtherUserProfile();
    loadOtherUserPosts();
    loadFollowStats();
    checkProfileFollowStatus();

});


// ======================================
// LOAD OTHER USER PROFILE
// ======================================

async function loadOtherUserProfile() {

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    if (!userId || !Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        document.getElementById("otherUserName").textContent =
            "Invalid user ID";
        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/users/profile/${userId}`,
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

        const user = data.user;

        document.getElementById("otherUserName").textContent =
            user.name;

        document.getElementById("otherUserBio").textContent =
            user.bio || "No bio available.";

        document.getElementById("otherUserImage").src =
            user.profile_image ||
            "https://placehold.co/150x150?text=User";

    } catch (error) {

        console.error("Profile Error:", error);

        document.getElementById("otherUserName").textContent =
            "Unable to load profile.";

    }

}


// ======================================
// LOAD OTHER USER POSTS
// ======================================

async function loadOtherUserPosts() {

    const container = document.getElementById("userPostsContainer");

    try {

        const response = await fetch(
            `${API_BASE_URL}/posts/user/${userId}`,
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

        container.innerHTML = "";

        document.getElementById("totalPosts").textContent =
            posts.length;

        if (posts.length === 0) {

            container.innerHTML =
                "<p>This user has not shared any posts yet.</p>";

            return;
        }


        posts.forEach(post => {

            // POST CARD
            const card = document.createElement("div");
            card.className = "post-card";


            // POST CONTENT
            const content = document.createElement("p");

            content.textContent = post.content || "";

            card.appendChild(content);


            // POST IMAGE
            if (post.image) {

                const image = document.createElement("img");

                image.src = post.image;
                image.alt = "Post image";

                image.onerror = function () {
                    this.style.display = "none";
                };

                card.appendChild(image);

            }


            // POST DATE
            const date = document.createElement("small");

            date.textContent = post.created_at
                ? new Date(post.created_at).toLocaleString()
                : "";

            card.appendChild(date);


            // ======================================
            // LIKE / UNLIKE SECTION
            // ======================================

            const likeSection = document.createElement("div");
            likeSection.className = "like-section";

            // LIKE BUTTON
            const likeButton = document.createElement("button");
            likeButton.textContent = "❤️ Like";

            // LIKE COUNT
            const likeCount = document.createElement("span");
            likeCount.style.marginLeft = "10px";

            // LOAD LIKE COUNT
            async function updateLikeCount() {

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/likes/count/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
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


            // CHECK WHETHER CURRENT USER LIKED THE POST
            async function checkLikeStatus() {

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/likes/check/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to check like status");
                    }

                    likeButton.textContent = data.liked
                        ? "💔 Unlike"
                        : "❤️ Like";

                } catch (error) {

                    console.error("Like Status Error:", error);

                }

            }


            // LIKE / UNLIKE CLICK
            likeButton.addEventListener("click", async () => {

                try {

                    likeButton.disabled = true;

                    const checkResponse = await fetch(
                        `${API_BASE_URL}/likes/check/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const checkData = await checkResponse.json();

                    if (!checkResponse.ok) {
                        throw new Error("Unable to check like status");
                    }

                    const isLiked = checkData.liked;

                    const url = isLiked
                        ? `${API_BASE_URL}/likes/unlike/${post.id}`
                        : `${API_BASE_URL}/likes/like/${post.id}`;

                    const response = await fetch(url, {
                        method: isLiked ? "DELETE" : "POST",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Unable to update like");
                    }

                    likeButton.textContent = isLiked
                        ? "❤️ Like"
                        : "💔 Unlike";

                    await updateLikeCount();

                } catch (error) {

                    console.error("Like Error:", error);

                    alert(error.message);

                } finally {

                    likeButton.disabled = false;

                }

            });


            // ADD LIKE ELEMENTS
            likeSection.appendChild(likeButton);
            likeSection.appendChild(likeCount);

            card.appendChild(likeSection);


            // INITIALIZE LIKE INFORMATION
            updateLikeCount();
            checkLikeStatus();

            // ======================================
            // COMMENT SECTION
            // ======================================

            const commentSection = document.createElement("div");

            commentSection.className = "comment-section";


            // COMMENT INPUT
            const commentInput = document.createElement("input");

            commentInput.type = "text";
            commentInput.placeholder = "Write a comment...";


            // COMMENT BUTTON
            const commentButton = document.createElement("button");

            commentButton.textContent = "Comment";


            // VIEW COMMENTS BUTTON
            const viewCommentsButton = document.createElement("button");

            viewCommentsButton.textContent = "View Comments";


            // COMMENTS CONTAINER
            const commentsContainer = document.createElement("div");

            commentsContainer.className = "comments-container";

            commentsContainer.style.display = "none";


            // VIEW / HIDE COMMENTS
            viewCommentsButton.addEventListener("click", () => {

                if (commentsContainer.style.display === "none") {

                    commentsContainer.style.display = "block";

                    viewCommentsButton.textContent = "Hide Comments";

                } else {

                    commentsContainer.style.display = "none";

                    viewCommentsButton.textContent = "View Comments";

                }

            });


            // ======================================
            // LOAD COMMENTS
            // ======================================

            async function loadComments() {

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/comments/post/${post.id}`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Unable to load comments"
                        );
                    }

                    const comments = Array.isArray(data)
                        ? data
                        : data.comments || data.data || [];

                    commentsContainer.innerHTML = "";

                    if (comments.length === 0) {

                        commentsContainer.textContent =
                            "No comments yet.";

                        return;
                    }


                    // DISPLAY COMMENTS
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


            // ======================================
            // ADD COMMENT
            // ======================================

            async function addComment() {

                const comment = commentInput.value.trim();

                if (!comment) {

                    alert("Please enter a comment.");

                    return;
                }

                try {

                    commentButton.disabled = true;

                    const response = await fetch(
                        `${API_BASE_URL}/comments/add/${post.id}`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },

                            body: JSON.stringify({
                                comment
                            })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Unable to add comment"
                        );
                    }

                    commentInput.value = "";

                    // Show comments after adding
                    commentsContainer.style.display = "block";

                    viewCommentsButton.textContent = "Hide Comments";

                    // Refresh comments
                    await loadComments();

                } catch (error) {

                    alert(error.message);

                    console.error("Add Comment Error:", error);

                } finally {

                    commentButton.disabled = false;

                }

            }


            commentButton.addEventListener("click", addComment);


            // ADD ELEMENTS
            commentSection.appendChild(commentInput);

            commentSection.appendChild(commentButton);

            commentSection.appendChild(viewCommentsButton);

            commentSection.appendChild(commentsContainer);

            card.appendChild(commentSection);


            // ADD POST TO PAGE
            container.appendChild(card);


            // LOAD EXISTING COMMENTS
            loadComments();

        });

    } catch (error) {

        console.error("Posts Error:", error);

        container.innerHTML =
            "<p>Unable to load user posts.</p>";

    }

}


// ======================================
// LOAD FOLLOWERS AND FOLLOWING COUNTS
// ======================================

async function loadFollowStats() {

    try {

        const response = await fetch(
            `${API_BASE_URL}/followers/count/${userId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load follow stats");
        }

        document.getElementById("totalFollowers").textContent =
            data.followers || 0;

        document.getElementById("totalFollowing").textContent =
            data.following || 0;

    } catch (error) {

        console.error("Follow Stats Error:", error);

    }

}


// ======================================
// CHECK FOLLOW STATUS
// ======================================

async function checkProfileFollowStatus() {

    const followBtn = document.getElementById("followBtn");

    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (!followBtn || !userId || !currentUser) return;

    if (Number(currentUser.id) === Number(userId)) {

        followBtn.style.display = "none";

        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/followers/check/${userId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to check follow status");
        }

        followBtn.textContent =
            data.isFollowing ? "Following" : "Follow";

        followBtn.classList.toggle("following", data.isFollowing);

    } catch (error) {

        console.error("Follow Status Error:", error);

    }

}


// ======================================
// FOLLOW / UNFOLLOW USER
// ======================================

const followBtn = document.getElementById("followBtn");

if (followBtn) {

    followBtn.addEventListener("click", async function () {

        const isFollowing =
            followBtn.textContent.trim() === "Following";

        const url = isFollowing
            ? `${API_BASE_URL}/followers/unfollow/${userId}`
            : `${API_BASE_URL}/followers/follow/${userId}`;

        try {

            followBtn.disabled = true;

            const response = await fetch(url, {

                method: isFollowing ? "DELETE" : "POST",

                headers: {
                    "Authorization": `Bearer ${token}`
                }

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Follow action failed");
            }

            followBtn.textContent =
                isFollowing ? "Follow" : "Following";

            followBtn.classList.toggle("following", !isFollowing);

            await loadFollowStats();

        } catch (error) {

            alert(error.message);

            console.error("Follow Error:", error);

        } finally {

            followBtn.disabled = false;

        }

    });

}