/* ============================================
   Gym Membership Management Script
   Handles sidebar navigation, date calculations, form logic, and localStorage storage
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ============= Sidebar Navigation =============
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburger');
    const sidebarClose = document.getElementById('sidebarClose');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle sidebar on hamburger click
    hamburger.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Close sidebar on close button click
    sidebarClose.addEventListener('click', () => {
        sidebar.classList.remove('active');
    });

    // Close sidebar when a navigation link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            sidebar.classList.remove('active');

            // Smooth scroll to section
            const targetId = link.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // ============= Membership Form Logic =============
    // Initialize members from localStorage
    let members = JSON.parse(localStorage.getItem('synkMembers')) || [];

    // Render members on page load
    renderMembers();

    // Form handling
    const membershipForm = document.getElementById('membershipForm');
    const memberNameInput = document.getElementById('memberName');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const planSelect = document.getElementById('planSelect');
    const startDateInput = document.getElementById('startDate');
    const startDateDisplayInput = document.getElementById('startDateDisplay');
    const startDatePickerButton = document.getElementById('startDatePickerButton');
    const endDateInput = document.getElementById('endDate');
    const statusInput = document.getElementById('status');

    // Ensure inputs are editable
    memberNameInput.type = 'text';
    phoneInput.type = 'tel';
    emailInput.type = 'email';
    memberNameInput.setAttribute('autocomplete', 'off');
    phoneInput.setAttribute('autocomplete', 'off');
    emailInput.setAttribute('autocomplete', 'off');

    function parseInputDate(dateStr) {
        if (!dateStr) return null;
        const match = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
        if (!match) return null;

        const [year, month, day] = dateStr.split('-').map(Number);
        if (!year || !month || !day) return null;

        const date = new Date(year, month - 1, day);
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function parseDisplayDate(dateStr) {
        if (!dateStr) return null;

        const normalized = String(dateStr).trim();
        const match = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.test(normalized);
        if (!match) return null;

        const [day, month, year] = normalized.split(/[/-]/).map(Number);
        if (!day || !month || !year) return null;

        const date = new Date(year, month - 1, day);
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function formatDisplayDate(date) {
        if (!date || Number.isNaN(date.getTime())) return '';
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    function addMonths(baseDate, monthsToAdd) {
        const targetYear = baseDate.getFullYear();
        const targetMonthIndex = baseDate.getMonth() + monthsToAdd;
        const normalizedYear = targetYear + Math.floor(targetMonthIndex / 12);
        const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
        const lastDayOfMonth = new Date(normalizedYear, normalizedMonth + 1, 0).getDate();
        const day = Math.min(baseDate.getDate(), lastDayOfMonth);
        return new Date(normalizedYear, normalizedMonth, day);
    }

    function syncStartDateDisplay() {
        const value = startDateInput.value.trim();
        startDateDisplayInput.value = value ? formatDisplayDate(parseInputDate(value)) : '';
    }

    function getMembershipStatus(endDateValue) {
        if (!endDateValue) return '';

        const endDateObj = parseDisplayDate(endDateValue);
        if (!endDateObj) return '';

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        endDateObj.setHours(0, 0, 0, 0);

        const diffTime = endDateObj - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return 'Expired';
        }

        if (diffDays <= 7) {
            return 'Expiring Soon';
        }

        return 'Active';
    }

    function calculateEndDate() {
        const plan = planSelect.value;
        const startValue = startDateInput.value.trim();

        if (!plan || !startValue) {
            endDateInput.value = '';
            statusInput.value = '';
            return;
        }

        const startDate = parseInputDate(startValue);
        if (!startDate) {
            endDateInput.value = '';
            statusInput.value = '';
            return;
        }

        let endDate;
        switch (plan) {
            case '1month':
                endDate = addMonths(startDate, 1);
                break;
            case '6months':
                endDate = addMonths(startDate, 6);
                break;
            case '1year':
                endDate = addMonths(startDate, 12);
                break;
            default:
                endDate = null;
        }

        if (!endDate) {
            endDateInput.value = '';
            statusInput.value = '';
            return;
        }

        endDateInput.value = formatDisplayDate(endDate);
        statusInput.value = getMembershipStatus(endDateInput.value);
    }

    function openWhatsAppMessage(memberData) {
        const message = `🏋️ *New Membership Registration*

*Name:* ${memberData.name}
*Phone:* ${memberData.phone}
*Email:* ${memberData.email}
*Plan:* ${memberData.plan}
*Start Date:* ${memberData.startDate}
*End Date:* ${memberData.endDate}
*Status:* ${memberData.status}

- SYNK Fitness Studio`;

        const whatsappURL = `https://wa.me/${memberData.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappURL, '_blank');
    }

    function getPlanName(planCode) {
        const planNames = {
            '1month': '1 Month',
            '6months': '6 Months',
            '1year': '1 Year'
        };
        return planNames[planCode] || planCode;
    }

    const EMAIL_CONFIG = {
        publicKey: '',
        serviceId: '',
        templateId: '',
        toEmail: 'surendar0072006@gmail.com'
    };

    async function sendRegistrationEmail(member) {
        const isConfigured = Boolean(
            EMAIL_CONFIG.publicKey &&
            EMAIL_CONFIG.serviceId &&
            EMAIL_CONFIG.templateId
        );

        if (!isConfigured) {
            console.warn('Email delivery is not configured. Add real EmailJS or Resend credentials before sending mail from this static site.');
            return { sent: false, reason: 'not-configured' };
        }

        try {
            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    publicKey: EMAIL_CONFIG.publicKey,
                    service_id: EMAIL_CONFIG.serviceId,
                    template_id: EMAIL_CONFIG.templateId,
                    template_params: {
                        name: member.name,
                        phone: member.phone,
                        email: member.email,
                        plan: getPlanName(member.plan),
                        startDate: member.startDate,
                        endDate: member.endDate,
                        status: member.status,
                        to_email: EMAIL_CONFIG.toEmail,
                        subject: 'New Membership Registration - SYNK Fitness Studio'
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Email send failed: ${response.status}`);
            }

            return { sent: true, reason: 'sent' };
        } catch (error) {
            console.error('Email send error:', error);
            return { sent: false, reason: 'send-error' };
        }
    }

    membershipForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const memberName = memberNameInput.value.trim();
        const phone = phoneInput.value.trim();
        const email = emailInput.value.trim();
        const plan = planSelect.value;
        const startDateValue = startDateInput.value.trim();

        if (!memberName) {
            alert('Please enter member name');
            memberNameInput.focus();
            return;
        }

        if (!phone || phone.length !== 10 || !/^\d{10}$/.test(phone)) {
            alert('Please enter a valid 10-digit phone number');
            phoneInput.focus();
            return;
        }

        if (!email) {
            alert('Please enter email address');
            emailInput.focus();
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            emailInput.focus();
            return;
        }

        if (!plan) {
            alert('Please select a membership plan');
            planSelect.focus();
            return;
        }

        if (!startDateValue) {
            alert('Please enter start date');
            startDateInput.focus();
            return;
        }

        const startDate = parseInputDate(startDateValue);
        if (!startDate) {
            alert('Please select a valid start date');
            startDateInput.focus();
            return;
        }

        const endDate = addMonths(startDate, plan === '1month' ? 1 : plan === '6months' ? 6 : 12);
        const endDateFormatted = formatDisplayDate(endDate);
        const membershipStatus = getMembershipStatus(endDateFormatted);

        const member = {
            id: Date.now(),
            name: memberName,
            phone: phone,
            email: email,
            plan: plan,
            startDate: formatDisplayDate(startDate),
            endDate: endDateFormatted,
            status: membershipStatus
        };

        members.push(member);
        localStorage.setItem('synkMembers', JSON.stringify(members));

        membershipForm.reset();
        startDateInput.value = '';
        startDateDisplayInput.value = '';
        endDateInput.value = '';
        statusInput.value = '';

        renderMembers();
        const emailResult = await sendRegistrationEmail(member);

        if (emailResult.sent) {
            alert('Membership added successfully');
        } else {
            alert('Membership added successfully. Email delivery is not configured yet. Please set up a valid email service to enable Gmail delivery.');
        }

        memberNameInput.focus();
    });

    function renderMembers() {
        const tableBody = document.querySelector('#membersTable tbody');
        tableBody.innerHTML = '';

        if (members.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="7" style="text-align: center; color: #999;">No members registered yet.</td>';
            tableBody.appendChild(row);
            return;
        }

        members.forEach((member) => {
            const row = document.createElement('tr');
            const endDate = parseDisplayDate(member.endDate);
            if (!endDate) return;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            endDate.setHours(0, 0, 0, 0);
            const diffTime = endDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let statusClass;
            let statusText;
            if (diffDays < 0) {
                statusClass = 'status-expired';
                statusText = 'Expired';
            } else if (diffDays <= 7 && diffDays >= 0) {
                statusClass = 'status-expiring';
                statusText = 'Expiring Soon';
            } else {
                statusClass = 'status-active';
                statusText = 'Active';
            }

            row.innerHTML = `
                <td>${member.name}</td>
                <td>${member.phone}</td>
                <td>${member.email || '-'}</td>
                <td>${getPlanName(member.plan)}</td>
                <td>${member.startDate}</td>
                <td>${member.endDate}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;

            tableBody.appendChild(row);
        });
    }

    const openStartDatePicker = () => {
        if (typeof startDateInput.showPicker === 'function') {
            startDateInput.showPicker();
        } else {
            startDateInput.click();
        }
    };

    startDateDisplayInput.addEventListener('click', openStartDatePicker);
    startDatePickerButton.addEventListener('click', openStartDatePicker);

    startDateInput.addEventListener('input', () => {
        syncStartDateDisplay();
        calculateEndDate();
    });

    startDateInput.addEventListener('change', () => {
        syncStartDateDisplay();
        calculateEndDate();
    });

    planSelect.addEventListener('change', calculateEndDate);

    if (startDateInput.value && planSelect.value) {
        calculateEndDate();
    }
});
