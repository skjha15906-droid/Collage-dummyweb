const menuButton = document.querySelector('.menu');
const navigation = document.querySelector('.navlinks');

menuButton?.addEventListener('click', () => {
  navigation.classList.toggle('open');
});

document.querySelectorAll('form').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const successMessage = form.querySelector('.success');

    if (!successMessage) return;

    successMessage.style.display = 'block';
    form.reset();
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

const adminNoticePanel = document.querySelector('.admin-notice-panel');

if (adminNoticePanel) {
  const loginForm = adminNoticePanel.querySelector('.admin-login-form');
  const uploadForm = adminNoticePanel.querySelector('.notice-upload-form');
  const errorMessage = adminNoticePanel.querySelector('.admin-error');
  const successMessage = adminNoticePanel.querySelector('.upload-success');
  const noticeList = document.querySelector('#uploaded-notices');
  const cancelEditButton = adminNoticePanel.querySelector('.cancel-edit');
  let editingNotice = null;

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const code = loginForm.querySelector('#admin-code').value;

    if (code !== adminNoticePanel.dataset.adminCode) {
      errorMessage.textContent = 'The administrator access code is incorrect.';
      return;
    }

    errorMessage.textContent = '';
    loginForm.hidden = true;
    uploadForm.hidden = false;
    adminNoticePanel.classList.add('is-admin');
    uploadForm.querySelector('#notice-title').focus();
  });

  uploadForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = uploadForm.querySelector('#notice-title').value.trim();
    const category = uploadForm.querySelector('#notice-category').value;
    const pdfFile = uploadForm.querySelector('#notice-pdf').files[0];

    if (!editingNotice && !pdfFile) {
      successMessage.textContent = 'Please select a PDF file to publish a notice.';
      return;
    }

    if (pdfFile && pdfFile.type !== 'application/pdf') {
      successMessage.textContent = 'Please select a valid PDF file.';
      return;
    }

    const today = new Date();
    const date = String(today.getDate()).padStart(2, '0');
    const month = today.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const formattedDate = today.toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    });
    const fileUrl = pdfFile ? URL.createObjectURL(pdfFile) : null;
    const emptyMessage = noticeList.querySelector('.empty-notices');
    emptyMessage?.remove();

    if (editingNotice) {
      editingNotice.querySelector('.date').innerHTML = `<b>${date}</b>${month}`;
      editingNotice.querySelector('h3').textContent = title;
      editingNotice.querySelector('small').textContent = `${category} · ${formattedDate}`;
      editingNotice.querySelector('.tag').textContent = category;
      if (fileUrl) editingNotice.querySelector('a').href = fileUrl;
      editingNotice = null;
      cancelEditButton.hidden = true;
      uploadForm.querySelector('button[type="submit"]').textContent = 'Publish notice PDF';
      successMessage.textContent = 'Notice updated for this browser session.';
    } else {
      const notice = document.createElement('div');
      const actions = document.createElement('div');
      notice.className = 'notice-row managed-notice';
      notice.innerHTML = `<div class="date"><b>${date}</b>${month}</div><div><h3></h3><small>${category} · ${formattedDate}</small><br><a target="_blank" rel="noopener">View PDF</a></div><span class="tag">${category}</span>`;
      notice.querySelector('h3').textContent = title;
      notice.querySelector('a').href = fileUrl;
      actions.className = 'notice-admin-actions';
      actions.innerHTML = '<button class="edit-notice" type="button">Edit</button><button class="delete-notice" type="button">Delete</button>';
      notice.querySelector('div:nth-child(2)').append(actions);
      actions.querySelector('.edit-notice').addEventListener('click', () => {
        editingNotice = notice;
        uploadForm.querySelector('#notice-title').value = notice.querySelector('h3').textContent;
        uploadForm.querySelector('#notice-category').value = notice.querySelector('.tag').textContent;
        uploadForm.querySelector('button[type="submit"]').textContent = 'Save changes';
        cancelEditButton.hidden = false;
        successMessage.textContent = 'Choose the replacement PDF and save your changes.';
        uploadForm.querySelector('#notice-title').focus();
      });
      actions.querySelector('.delete-notice').addEventListener('click', () => {
        notice.remove();
      });
      noticeList.prepend(notice);
      successMessage.textContent = 'Notice PDF published for this browser session.';
    }
    uploadForm.reset();
  });

  cancelEditButton.addEventListener('click', () => {
    editingNotice = null;
    uploadForm.reset();
    cancelEditButton.hidden = true;
    uploadForm.querySelector('button[type="submit"]').textContent = 'Publish notice PDF';
    successMessage.textContent = 'Notice editing cancelled.';
  });
}
