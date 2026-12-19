// const catchAsync = require("../utils/catchAsync");
// const { success } = require("../utils/response");
// const AppError = require("../utils/AppError");
// const paymentService = require("../services/paymentService");
// const { Payment  , Order , Product , OrderItem , ProductImage } = require("../models");

// exports.create = catchAsync(async (req, res) => {
//   const { orderId, paymentMethod, amount, transactionId } = req.body;
//   const payment = await paymentService.createPayment({
//     orderId,
//     paymentMethod,
//     amount,
//     transactionId,
//   });
//   return success(res, {
//     message: "Payment processed successfully",
//     data: payment,
//     statusCode: 201,
//   });
// });

// exports.getOne = catchAsync(async (req, res) => {
//   const payment = await Payment.findByPk(req.params.id);
//   if (!payment) throw new AppError("Payment not found", 404);
//   return success(res, {
//     message: "Payment fetched successfully",
//     data: payment,
//   });
// });

// exports.getByOrder = catchAsync(async (req, res) => {
//   const payment = await Payment.findOne({
//     where: { orderId: req.params.orderId },
//   });
//   if (!payment) throw new AppError("Payment not found for this order", 404);
//   return success(res, {
//     message: "Payment fetched successfully",
//     data: payment,
//   });
// });

// exports.updateStatus = catchAsync(async (req, res) => {
//   const payment = await paymentService.updatePaymentStatus(
//     req.params.id,
//     req.body.status,
//   );
//   return success(res, {
//     message: "Payment status updated successfully",
//     data: payment,
//   });
// });

// exports.getAll = catchAsync(async (req, res) => {
//   const payments = await Payment.findAll({
//     include: [
//       {
//         model: Order,
//         as: "order",
//         include: [
//           {
//             model: OrderItem,
//             as: "items",
//             include: [
//               {
//                 model: Product,
//                 as: "product",
//                 include: [
//                   {
//                     model: ProductImage,
//                     as: "images",
//                   },
//                 ],
//               },
//             ],
//           },
//         ],
//       },
//     ],
//     order: [["createdAt", "DESC"]],
//   });

//   return success(res, {
//     message: "Payments fetched successfully",
//     data: payments,
//   });
// });

const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const paymentService = require("../services/paymentService");

const {
  Payment,
  Order,
  Product,
  OrderItem,
  ProductImage,
  Customer,
} = require("../models");

// =========================================================
// CREATE PAYMENT
// POST /api/payment
// =========================================================

exports.create = catchAsync(async (req, res) => {
  const { orderId, paymentMethod, amount, transactionId } = req.body;

  const payment = await paymentService.createPayment({
    orderId,
    paymentMethod,
    amount,
    transactionId,
  });

  return success(res, {
    message: "Payment processed successfully",
    data: payment,
    statusCode: 201,
  });
});

// =========================================================
// GET ONE PAYMENT
// GET /api/payment/:id
// =========================================================

exports.getOne = catchAsync(async (req, res) => {
  const payment = await Payment.findByPk(req.params.id, {
    include: [
      {
        model: Order,
        as: "order",

        // Customer of Order
        include: [
          {
            model: OrderItem,
            as: "items",

            include: [
              {
                model: Product,
                as: "product",

                include: [
                  {
                    model: ProductImage,
                    as: "images",
                  },
                ],
              },
            ],
          },

          // If your Order belongsTo Customer
          {
            model: Customer,
            as: "customer",
          },
        ],
      },
    ],
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  console.log("PAYMENT DETAIL:", JSON.stringify(payment, null, 2));

  return success(res, {
    message: "Payment fetched successfully",
    data: payment,
  });
});

// =========================================================
// GET PAYMENT BY ORDER
// GET /api/payment/order/:orderId
// =========================================================

exports.getByOrder = catchAsync(async (req, res) => {
  const payment = await Payment.findOne({
    where: {
      orderId: req.params.orderId,
    },

    include: [
      {
        model: Order,
        as: "order",

        include: [
          {
            model: OrderItem,
            as: "items",

            include: [
              {
                model: Product,
                as: "product",

                include: [
                  {
                    model: ProductImage,
                    as: "images",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  if (!payment) {
    throw new AppError("Payment not found for this order", 404);
  }

  return success(res, {
    message: "Payment fetched successfully",
    data: payment,
  });
});

// =========================================================
// UPDATE PAYMENT STATUS
// PATCH /api/payment/:id/status
// =========================================================

exports.updateStatus = catchAsync(async (req, res) => {
  const payment = await paymentService.updatePaymentStatus(
    req.params.id,
    req.body.status,
  );

  return success(res, {
    message: "Payment status updated successfully",
    data: payment,
  });
});

// =========================================================
// GET ALL PAYMENTS
// GET /api/payment
// =========================================================

exports.getAll = catchAsync(async (req, res) => {
  const payments = await Payment.findAll({
    include: [
      {
        model: Order,
        as: "order",

        include: [
          {
            model: OrderItem,
            as: "items",

            include: [
              {
                model: Product,
                as: "product",

                include: [
                  {
                    model: ProductImage,
                    as: "images",
                  },
                ],
              },
            ],
          },

          {
            model: Customer,
            as: "customer",
          },
        ],
      },
    ],

    order: [["createdAt", "DESC"]],
  });

  console.log("ALL PAYMENTS:", JSON.stringify(payments, null, 2));

  return success(res, {
    message: "Payments fetched successfully",
    data: payments,
  });
});
