class Schedules {
  constructor() {
    this.form = document.querySelector('form');
    this.schedules = document.getElementById('schedules');
    this.addButton = document.getElementById('btnAdd');

    this.data = null;
    this.scheduleCount = null;
    this.staffList = null;

    this.init();
  }

  async retrieveStaff() {
    let response = await fetch('/api/staff_members');
    let data = await response.json();
    return data;
  }

  async postSchedules(json) {
    let response = await fetch(this.form.action, {
      method: this.form.method,
      headers: { "Content-Type": "application/json" },
      body: json,
    });
    return response;
  }

  async handleSubmit(e) {
    e.preventDefault();
    let json = this.formInputsToJSON();
    let response = await this.postSchedules(json);

    if (response.status === 201) this.reset();
    alert(await response.text());
  }

  formInputsToJSON() {
    let schedules = this.form.querySelector('#schedules').children;
    let result = [];
    for (let idx = 0; idx < schedules.length; idx += 1) {
      let scheduleId = schedules[idx].id.split('_')[1];
      const staff_id = schedules[idx].querySelector(`#staff_${scheduleId}`).value;
      const date = schedules[idx].querySelector(`#date_${scheduleId}`).value;
      const time = schedules[idx].querySelector(`#time_${scheduleId}`).value;
      result.push({ staff_id, date, time });
    }
    return JSON.stringify({ schedules: result });
  }

  async handleAddSchedule(e) {
    e.preventDefault();
    this.scheduleCount += 1;
    this.addScheduleBlock(this.scheduleCount, this.staffList);
  }

  async reset() {
    this.data = await this.retrieveStaff();
    this.staffList = this.createOptions(this.data);
    this.scheduleCount = 1;
    this.schedules.innerHTML = '';
    this.form.reset();
    this.addScheduleBlock(this.scheduleCount, this.staffList);
  }

  addScheduleBlock(count, list) {
    let block = this.createScheduleBlock(count, list);
    this.schedules.insertAdjacentHTML('beforeend', block);
  }

  createOptions(data) {
    let result = '';
    for (const staff of data) {
      let html = `<option value="${staff.id}">${staff.name}</option>`;
      result += html;
    }
    return result;
  }

  createScheduleBlock(idx, list) {
    let html = `<fieldset id="schedule_${idx}">
      <legend>Schedule ${idx}</legend>
      <div>
        <label for="staff_${idx}">Staff Name:</label>
        <select id="staff_${idx}" name="staff_${idx}">${list}</select>
      </div>
      <div>
        <label for="date_${idx}">Date:</label>
        <input type="text" id="date_${idx}" name="date_${idx}" placeholder="mm-dd-yy">
      </div>
      <div>
        <label for="time_${idx}">Time:</label>
        <input type="text" id="time_${idx}" name="time_${idx}" placeholder="hh:mm">
      </div>
    </fieldset>`;
    return html;
  }

  async init() {
    await this.reset();
    this.addButton.addEventListener('click', this.handleAddSchedule.bind(this));
    this.form.addEventListener('submit', this.handleSubmit.bind(this));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Schedules();
});