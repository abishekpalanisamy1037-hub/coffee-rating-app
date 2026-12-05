
// Load coffee data from database
async function loadCoffees() {
    try {
        const response = await fetch("/api/coffees");
        const coffees = await response.json();

        const container = document.querySelector(".coffee-container");
        container.innerHTML = "";

        coffees.forEach(coffee => {
            const card = document.createElement("div");
            card.className = "coffee-card";

            const title = document.createElement("h2");
            title.textContent = coffee.name;

            const description = document.createElement("p");
            description.textContent = coffee.description;

            const votes = document.createElement("h3");
            votes.textContent = "Votes: ";

            const count = document.createElement("span");
            count.textContent = coffee.votes;
            votes.appendChild(count);

            const button = document.createElement("button");
            button.textContent = "Vote Now";

            button.addEventListener("click", async () => {
                button.disabled = true;

                try {
                    const result = await fetch(`/api/vote/${coffee.id}`, {
                        method: "POST"
                    });

                    if (!result.ok) {
                        throw new Error("Vote failed");
                    }

                    const updatedCoffee = await result.json();
                    count.textContent = updatedCoffee.votes;

                } catch (error) {
                    alert("Unable to submit vote. Try again!");
                } finally {
                    button.disabled = false;
                }
            });

            card.append(title, description, votes, button);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading coffees:", error);
        alert("Unable to connect to server!");
    }
}

loadCoffees();
