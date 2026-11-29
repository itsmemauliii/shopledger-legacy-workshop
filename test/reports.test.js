var test = require('node:test');
var assert = require('node:assert/strict');

var pricing = require('../lib/pricing');
var reports = require('../lib/reports');

test('GST reconciliation matches stored billing totals across HSN slabs and coupons', function () {
  var orders = [
    {
      id: 1002,
      date: '05/01/2022',
      customer: 'Anil Kulkarni',
      coupon: 'SAVE10',
      items: [
        { id: 1, name: 'Rice', hsn: '1006', price: 640, qty: 1 },
        { id: 4, name: 'Sunflower oil', hsn: '1512', price: 190, qty: 2 }
      ]
    },
    {
      id: 1003,
      date: '14/01/2022',
      customer: 'Walk-in',
      coupon: 'FLAT50',
      items: [
        { id: 7, name: 'Butter', hsn: '0405', price: 260, qty: 1 },
        { id: 8, name: 'Tea', hsn: '0902', price: 140, qty: 1 }
      ]
    },
    {
      id: 1008,
      date: '15/03/2022',
      customer: 'Walk-in',
      coupon: '',
      items: [
        { id: 8, name: 'Tea', hsn: '0902', price: 140, qty: 1 },
        { id: 12, name: 'Sherbet', hsn: '2106', price: 180, qty: 2 }
      ]
    }
  ].map(function (order) {
    var totals = pricing.computeTotals(order.items, order.coupon);
    order.subtotal = totals.subtotal;
    order.discount = totals.discount;
    order.tax = totals.tax;
    order.total = totals.total;
    return order;
  });

  var reconciliation = reports.getGstReconciliation({ orders: orders });

  assert.equal(reconciliation.totalChecked, 3);
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.totalDelta, 0);
  reconciliation.rows.forEach(function (row) {
    assert.equal(row.matched, true, 'order #' + row.orderId + ' should reconcile');
    assert.equal(row.invoiceDiscount, row.ledgerDiscount);
    assert.equal(row.invoiceTax, row.ledgerTax);
    assert.equal(row.invoiceTotal, row.ledgerTotal);
  });
});
