const SEARCH_API = "http://localhost:5000/api";

const token = localStorage.getItem("token");

const usersContainer = document.getElementById("usersContainer");

// CHECK LOGIN
if (!token) {
    window.location.href = "login.html";
}


// LOAD ALL USERS
async function loadUsers() {

    try {

        const response = await fetch(
            `${SEARCH_API}/users/all`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load users");
        }

        const users = Array.isArray(data)
            ? data
            : data.users || data.data || [];

        displayUsers(users);

    } catch (error) {

        usersContainer.textContent = error.message;
        console.error(error);

    }
}


// SEARCH USERS
async function searchUsers() {

    const name = document.getElementById("searchInput").value.trim();

    if (!name) {
        loadUsers();
        return;
    }

    try {

        const response = await fetch(
            `${SEARCH_API}/users/search?name=${encodeURIComponent(name)}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Search failed");
        }

        const users = Array.isArray(data)
            ? data
            : data.users || data.data || [];

        displayUsers(users);

    } catch (error) {

        usersContainer.textContent = error.message;
        console.error(error);

    }
}


// DISPLAY USERS
function displayUsers(users) {

    usersContainer.innerHTML = "";

    if (!users.length) {
        usersContainer.textContent = "No users found.";
        return;
    }

    // GET LOGGED-IN USER
    const currentUser = JSON.parse(localStorage.getItem("user"));

    users.forEach(user => {

        // Do not show logged-in user
        if (currentUser && Number(user.id) === Number(currentUser.id)) {
            return;
        }

        const card = document.createElement("div");
        card.className = "user-card";

        // PROFILE IMAGE
        const profileImage = document.createElement("img");

        profileImage.src =
            user.profile_image || "https://placehold.co/100x100?text=User";

        profileImage.alt = user.name;

        profileImage.className = "search-profile-image";

        profileImage.onerror = function () {
            this.src = "https://placehold.co/100x100?text=User";
        };

        // USER INFORMATION
        const userInfo = document.createElement("div");
        userInfo.className = "user-info";

        const name = document.createElement("h3");
        name.textContent = user.name;
        name.style.cursor = "pointer";

        const bio = document.createElement("p");
        bio.textContent = user.bio || "No bio available";

        // OPEN USER PROFILE
        function openUserProfile() {
            window.location.href = `user-profile.html?id=${user.id}`;
        }

        profileImage.addEventListener("click", openUserProfile);
        name.addEventListener("click", openUserProfile);

        userInfo.appendChild(name);
        userInfo.appendChild(bio);

        // ACTION BUTTONS
        const actions = document.createElement("div");
        actions.className = "user-actions";

        const followButton = document.createElement("button");
        followButton.textContent = "Follow";
        followButton.className = "follow-btn";

        const unfollowButton = document.createElement("button");
        unfollowButton.textContent = "Following";
        unfollowButton.className = "unfollow-btn";

        // CHECK FOLLOW STATUS
        async function checkFollowStatus() {

            try {

                const response = await fetch(
                    `${SEARCH_API}/followers/check/${user.id}`,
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

                followButton.style.display =
                    data.isFollowing ? "none" : "inline-block";

                unfollowButton.style.display =
                    data.isFollowing ? "inline-block" : "none";

            } catch (error) {

                console.error("Follow Status Error:", error);

            }

        }

        checkFollowStatus();

        // FOLLOW
        followButton.addEventListener("click", async () => {

            const success = await toggleFollow(user.id, false);

            if (success) {
                followButton.style.display = "none";
                unfollowButton.style.display = "inline-block";
            }

        });

        // UNFOLLOW
        unfollowButton.addEventListener("click", async () => {

            const success = await toggleFollow(user.id, true);

            if (success) {
                unfollowButton.style.display = "none";
                followButton.style.display = "inline-block";
            }

        });

        actions.appendChild(followButton);
        actions.appendChild(unfollowButton);

        card.appendChild(profileImage);
        card.appendChild(userInfo);
        card.appendChild(actions);

        usersContainer.appendChild(card);

    });

}


// FOLLOW / UNFOLLOW
async function toggleFollow(userId, isFollowing) {

    const url = isFollowing
        ? `${SEARCH_API}/followers/unfollow/${userId}`
        : `${SEARCH_API}/followers/follow/${userId}`;

    try {

        const response = await fetch(url, {
            method: isFollowing ? "DELETE" : "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Action failed");
        }

        return true;

    } catch (error) {

        alert(error.message);
        console.error(error);

        return false;

    }

}


// LOAD USERS WHEN PAGE OPENS
loadUsers();