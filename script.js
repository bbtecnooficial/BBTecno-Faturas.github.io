// --- Ligar os elementos HTML ao nosso JavaScript ---
const newInvoiceBtn = document.querySelector('.new-invoice-btn');
const modal = document.getElementById('invoice-form-modal');
const closeBtn = document.querySelector('.close-btn');
const invoiceForm = document.getElementById('invoice-form');
const invoicesTableBody = document.querySelector('.recent-invoices tbody');
const totalOpenInvoicesElement = document.getElementById('total-open-invoices');
const totalOverdueInvoicesElement = document.getElementById('total-overdue-invoices');
const notificationElement = document.getElementById('notification');

// --- Armazenamento de Dados ---
let invoices = JSON.parse(localStorage.getItem('invoices')) || [];

// --- Funções de Ajuda ---
function renderInvoices() {
    invoicesTableBody.innerHTML = '';

    const statusMap = {
        'paid': 'Pago',
        'pending': 'Pendente',
        'overdue': 'Atrasado'
    };

    invoices.forEach((invoice, index) => {
        const newRow = document.createElement('tr');

        const invoiceNumberCell = document.createElement('td');
        invoiceNumberCell.textContent = 'Fatura - 00' + (index + 1);

        const invoiceDateCell = document.createElement('td');
        invoiceDateCell.textContent = invoice.date;

        const serviceTypeCell = document.createElement('td');
        serviceTypeCell.textContent = invoice.service;

        const clientNameCell = document.createElement('td');
        clientNameCell.textContent = invoice.clientName;

        const amountCell = document.createElement('td');
        amountCell.textContent = '€ ' + parseFloat(invoice.amount).toFixed(2);

        const statusCell = document.createElement('td');
        statusCell.textContent = statusMap[invoice.status] || invoice.status;
        statusCell.className = 'status-' + invoice.status;
        
        const actionsCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Apagar';
        deleteButton.className = 'delete-btn';
        deleteButton.onclick = () => deleteInvoice(index);
        actionsCell.appendChild(deleteButton);

        newRow.appendChild(invoiceNumberCell);
        newRow.appendChild(invoiceDateCell);
        newRow.appendChild(serviceTypeCell);
        newRow.appendChild(clientNameCell);
        newRow.appendChild(amountCell);
        newRow.appendChild(statusCell);
        newRow.appendChild(actionsCell);
        invoicesTableBody.appendChild(newRow);
    });
    
    updateTotals();
}

// Corrigido: Função para mostrar a notificação
function showNotification(message, type) {
    notificationElement.textContent = message;
    
    // Adicionar a classe de estilo e a animação de entrada
    notificationElement.classList.remove('hidden');
    notificationElement.classList.remove('error', 'success', 'notification-slide-in', 'notification-slide-out');
    notificationElement.classList.add(type);
    notificationElement.classList.add('notification-slide-in');
    
    // Esconder a notificação após 3 segundos
    setTimeout(() => {
        // Mudar para a animação de saída
        notificationElement.classList.remove('notification-slide-in');
        notificationElement.classList.add('notification-slide-out');
        
        // Esconder completamente após a animação
        setTimeout(() => {
            notificationElement.classList.add('hidden');
            notificationElement.classList.remove('notification-slide-out');
        }, 500); // 500ms é a duração da animação
    }, 3000);
}

function updateTotals() {
    let totalOpen = 0;
    let totalOverdue = 0;

    invoices.forEach(invoice => {
        const amount = parseFloat(invoice.amount);
        if (invoice.status === 'pending') {
            totalOpen += amount;
        } else if (invoice.status === 'overdue') {
            totalOpen += amount;
            totalOverdue += amount;
        }
    });

    totalOpenInvoicesElement.textContent = '€ ' + totalOpen.toFixed(2);
    totalOverdueInvoicesElement.textContent = '€ ' + totalOverdue.toFixed(2);
}

function deleteInvoice(index) {
    invoices.splice(index, 1);
    localStorage.setItem('invoices', JSON.stringify(invoices));
    renderInvoices();
    showNotification('Fatura apagada com sucesso!', 'success');
}

// --- Lógica Principal (eventos) ---
renderInvoices();

newInvoiceBtn.addEventListener('click', () => {
    modal.style.display = 'flex';
});

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

invoiceForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const date = document.getElementById('invoice-date').value;
    const service = document.getElementById('service-type').value;
    const clientName = document.getElementById('client-name').value;
    const amount = document.getElementById('amount').value;
    const status = document.getElementById('status').value;

    const newInvoice = {
        date: date,
        service: service,
        clientName: clientName,
        amount: amount,
        status: status
    };

    invoices.unshift(newInvoice);
    localStorage.setItem('invoices', JSON.stringify(invoices));

    renderInvoices();

    invoiceForm.reset();
    modal.style.display = 'none';
    showNotification('Fatura adicionada com sucesso!', 'success');
});