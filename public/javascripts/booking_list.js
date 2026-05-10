const bookedDatesDiv = document.querySelector('.booking_dates');


const bookings = {
  async retrieveBookingDetails(date) {
    let data;
    try {
      let encodedDate = encodeURIComponent(date);
      let response = await fetch(`/api/bookings/${encodedDate}`);
      data = await response.json();
    } catch (error) {
      alert("Network error while getting booking details.");
    }

    return data;
  },

  async retrieveBookedDates() {
    let dates;
    try {
      let response = await fetch('/api/bookings');
      dates = await response.json();
    } catch (error) {
      alert("Network error while getting booked dates.");
    }

    return dates;
  },

  async displayBookedDates() {
    let dates = await this.retrieveBookedDates();
    if (!dates) {
      console.error("Unable to retrieve dates at this time. Try again.");
      return;
    }

    const ul = document.createElement('ul');
    for (const date of dates) {
      let html = `<li><a href="#">${date}</a></li>`;
      ul.insertAdjacentHTML('beforeend', html);
    }
    bookedDatesDiv.appendChild(ul);
  },
};

function createDetails(data) {
  const ul = document.createElement('ul');

  for (const [name, email, time] of data) {
    const li = document.createElement('li');
    li.textContent = `${name} | ${email} | ${time}`;
    ul.appendChild(li);
  }

  return ul;
}

async function dateClick(e) {
  e.preventDefault();
  let li = e.target.closest('li');
  if (e.target.tagName !== 'A' || li.childElementCount > 1) return;
  let date = e.target.textContent;
  let data = await bookings.retrieveBookingDetails(date);
  if (!data) return;
  let ul = createDetails(data);
  li.appendChild(ul);
}

bookings.displayBookedDates();
bookedDatesDiv.addEventListener('click', dateClick);