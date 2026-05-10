class TimeoutError extends Error {
  constructor(message="Operation timed out") {
    super(message);
    this.name = "TimeoutError";
  }
}

async function retrieveSchedules() {
  let schedules;
  try {
    let response = await withTimeout(fetch('/api/schedules'), 5000);
    schedules = await response.json();

    if (schedules.length > 0) {
      let tally = buildTally(schedules);
      alert(Object.entries(tally).map(([key, value]) => `${key}: ${value}`).join('\n'));
    } else {
      alert('There are no schedules available to book.');
    }
  } catch (error) {
    if (error instanceof TimeoutError) {
      alert("It is taking longer than usual, please try again later.");
    } else {
      console.error(error.message);
    }
  } finally {
    alert("The request has completed.");
  }
}

function buildTally(schedules) {
  let tally = {};
  for (const schedule of schedules) {
    let key = `staff ${schedule.staff_id}`;
    tally[key] = (tally[key] || 0) + 1;
  }

  return tally;
}

function withTimeout(promise, delay) {
  let timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      reject(new TimeoutError());
    }, delay);
  });

  return Promise.race([promise, timeoutPromise]);
}

document.addEventListener('DOMContentLoaded', () => {
  retrieveSchedules();
  const form = document.querySelector('form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    const json = JSON.stringify(data);

    let response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
    });

    switch (response.status) {
      case 201: {
        let data = await response.json();
        alert(`Succesfully created staff with id: ${data.id}`);
        form.reset();
        break;
      }
      case 400: {
        alert(await response.text());
        break;
      }
    }
  })
})