/* One event, including the booking interaction, for every editorial style. */
(() => {
  const photograph = new URL('./assets/optical-table.jpg', document.currentScript.src).href;
  const sessions = [
    { time: '10:00', name: 'Inside the optical bench' },
    { time: '11:00', name: 'Light in motion' },
    { time: '12:00', name: 'Reading a spectrum' }
  ];
  const visits = new EventTarget();
  let selectedSession = null;
  let nextId = 0;

  class OpenDay extends HTMLElement {
    connectedCallback() {
      if (!this.firstElementChild) this.build();
      visits.addEventListener('change', this.reflectBooking);
      this.reflectBooking();
    }
    disconnectedCallback() { visits.removeEventListener('change', this.reflectBooking); }

    build() {
      const prefix = 'open-day-' + ++nextId;
      const title = this.getAttribute('heading-level') === '1' ? 'h1' : 'h4';
      const subheading = title === 'h1' ? 'h2' : 'h5';
      this.classList.add('pr-edition');
      this.innerHTML = `
        <article class="pr-sheet" aria-labelledby="${prefix}-title">
          <header class="pr-imprint">
            <span class="pr-lab-name"><i aria-hidden="true"></i>Meridian Optics Lab</span>
            <button type="button" class="pr-jump">Programme <span aria-hidden="true">↓</span></button>
          </header>
          <div class="pr-spread">
            <div class="pr-intro">
              <${title} class="pr-display" id="${prefix}-title">Lab <span>Open Day</span></${title}>
              <p class="pr-lead">Spend a morning at the optical bench. Follow light from its source to the instruments that read it.</p>
            </div>
            <div class="pr-visit">
              <time class="pr-date" datetime="2027-03-20"><b>20</b> <span>Mar</span> <span>2027</span></time>
              <p class="pr-venue">10:00–13:00 <span>East Wing, Studio 04</span></p>
              <button type="button" class="pr-book" aria-haspopup="dialog">Book a visit</button>
              <p class="pr-book-status" role="status"></p>
            </div>
            <figure class="pr-plate">
              <div class="pr-image"><img alt="An optical table set with mirrors and instruments beneath shelves of measuring equipment." width="1440" height="1080"></div>
              <figcaption><a href="https://www.nist.gov/image/optical-table">Optical table · NIST</a></figcaption>
            </figure>
          </div>
          <section class="pr-programme" aria-labelledby="${prefix}-programme">
            <${subheading} class="pr-programme-title" id="${prefix}-programme" tabindex="-1">Programme</${subheading}>
            <ol>${sessions.map(s => `<li><time datetime="${s.time}">${s.time}</time><span>${s.name}</span></li>`).join('')}</ol>
          </section>
        </article>
        <dialog class="pr-booking" aria-labelledby="${prefix}-booking">
          <form>
            <h2 id="${prefix}-booking">Book a visit</h2>
            <p>This is a sample event. Your selection lasts for this page visit.</p>
            <label for="${prefix}-session">Session</label>
            <select id="${prefix}-session" class="pr-field">${sessions.map(s => `<option value="${s.time}">${s.time} · ${s.name}</option>`).join('')}</select>
            <div><button class="pr-control pr-primary" type="submit">Save my place</button>
              <button class="pr-control" type="button" data-dismiss>Cancel</button></div>
          </form>
        </dialog>`;
      this.querySelector('img').src = photograph;
      const programme = this.querySelector('.pr-programme [tabindex]');
      this.querySelector('.pr-jump').addEventListener('click', () => {
        programme.focus({ preventScroll: true });
        programme.scrollIntoView({ block: 'center' });
      });
      const dialog = this.querySelector('dialog');
      const select = dialog.querySelector('select');
      this.querySelector('.pr-book').addEventListener('click', () => {
        select.value = selectedSession || sessions[0].time;
        dialog.showModal();
        select.focus();
      });
      dialog.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
      dialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        selectedSession = select.value;
        dialog.close();
        visits.dispatchEvent(new Event('change'));
      });
    }

    reflectBooking = () => {
      const session = sessions.find(s => s.time === selectedSession);
      for (const row of this.querySelectorAll('.pr-programme li')) {
        if (row.querySelector('time').dateTime === selectedSession) row.setAttribute('aria-current', 'true');
        else row.removeAttribute('aria-current');
      }
      this.querySelector('.pr-book').textContent = session ? 'Change session' : 'Book a visit';
      this.querySelector('.pr-book-status').textContent = session ? 'Selected · ' + session.time + ' ' + session.name : '';
    };
  }
  customElements.define('pr-open-day', OpenDay);
})();
