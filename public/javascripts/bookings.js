class Bookings {
  constructor() {
    this.schedule = document.getElementById('schedule');
    this.bookingForm = document.getElementById('booking');
    this.bookingEmail = this.bookingForm.querySelector('#student_email');
    this.registrationForm = document.getElementById('registration');
    this.registrationDiv = document.querySelector('.registration');
    this.registrationEmail = this.registrationForm.querySelector('#email');
    this.bookingSequence = document.getElementById('booking_sequence');

    this.init();
  }

  async retrieveSchedules() {
    let json;
    try {
      let response = await fetch('/api/schedules');
      json = await response.json();
    } catch (error) {
      console.error(error);
    }

    return json;
  }

  async retrieveStaff() {
    let json;
    try {
      let response = await fetch('/api/staff_members');
      json = await response.json();
    } catch (error) {
      console.error(error);
    }

    return json;
  }

  createOpenSchedules(schedules, staffMembers) {
    const staffMap = {};
    staffMembers.forEach(staff => staffMap[staff.id] = staff.name);
    let openSchedules = schedules.filter(schedule => !schedule.student_email);
    for (const schedule of openSchedules) {
      let scheduleId = schedule.id;
      let staffName = staffMap[schedule.staff_id];
      let date = schedule.date;
      let time = schedule.time;
      let html = `<option value="${scheduleId}">${staffName} | ${date} | ${time}</option>`;
      this.schedule.insertAdjacentHTML('beforeend', html);
    }
  }

  hideForm() {
    this.registrationDiv.classList.add('hide');
    this.registrationDiv.classList.remove('show');
  }

  showForm() {
    this.registrationDiv.classList.add('show');
    this.registrationDiv.classList.remove('hide');
  }

  validEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  formInputsToJSON(form) {
    const formData = new FormData(form);
    const jsonObject = Object.fromEntries(formData.entries());
    const json = JSON.stringify(jsonObject);
    return json;
  }

  async submitBooking() {
    const json = this.formInputsToJSON(this.bookingForm);
    return fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
    });
  }

  async submitRegistration() {
    let json = this.formInputsToJSON(this.registrationForm);
    return fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
    });
  }

  async handleBooking(e) {
    e.preventDefault();
    let email = this.bookingEmail.value;
    if (!this.validEmail(email)) {
      alert("Please enter a valid email address.");
      return;
    }
    let response;

    try {
      response = await this.submitBooking();
    } catch (error) {
      alert('Network error while booking.');
      return;
    }

    if (response.status === 204) {
      alert("Booking successful!");
      this.bookingForm.reset();
    } else {
      let message = await response.text();
      let match = message.match(/\d+$/)
      if (!match) {
        alert(message);
      } else {
        let sequence = match[0];
        alert(`Student does not exist; booking_sequence: ${sequence}`);
        this.registrationEmail.value = email;
        this.bookingSequence.value = sequence;
        this.showForm();
      }
    }
  }

  async handleRegistration(e) {
    e.preventDefault();
    let response;

    try {
      response = await this.submitRegistration();
    } catch (error) {
      alert("Network error while registering.");
      return;
    }

    if (response.status === 201) {
      alert("Student successfully added to the database.");
      let booking;
      try {
        booking = await this.submitBooking();
      } catch (error) {
        console.error(error);
      }

      if (booking.status !== 204) {
        alert(await booking.text());
        return;
      }
      alert("Booked!");
      this.bookingForm.reset();
      this.hideForm();
      this.registrationForm.reset();
    } else {
      alert(await response.text());
    }
  }

  bind() {
    this.bookingForm.addEventListener('submit', this.handleBooking.bind(this));
    this.registrationForm.addEventListener('submit', this.handleRegistration.bind(this));
  }

  async init() {
    this.hideForm();
    this.schedules = await this.retrieveSchedules();
    this.staffMembers = await this.retrieveStaff();

    if (!this.schedules || !this.staffMembers) {
      alert("Unable to load schedules. Please try again later.");
      return;
    }

    this.createOpenSchedules(this.schedules, this.staffMembers);
    this.bind();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Bookings();
})