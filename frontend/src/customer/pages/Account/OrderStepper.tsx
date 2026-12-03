import { Box } from '@mui/material';
import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

const steps = [
  { name: 'Awaiting payment', description: 'Payment is being confirmed', value: 'PENDING' },
  { name: 'Order placed', description: 'Order received', value: 'PLACED' },
  { name: 'Packed', description: 'Your order is being prepared', value: 'CONFIRMED' },
  { name: 'Shipped', description: 'Your order is on its way', value: 'SHIPPED' },
  { name: 'Delivered', description: 'Your order has arrived', value: 'DELIVERED' },
];

const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

const OrderStepper = ({
  orderStatus,
  orderDate,
  deliverDate,
}: {
  orderStatus: string;
  orderDate?: string;
  deliverDate?: string;
}) => {
  const normalizedStatus = orderStatus || 'STATUS UNAVAILABLE';
  const statusStep =
    normalizedStatus === 'CANCELLED'
      ? [
          { name: 'Order placed', description: formatDate(orderDate), value: 'PLACED' },
          { name: 'Order cancelled', description: formatDate(orderDate), value: 'CANCELLED' },
        ]
      : steps.map((step) => ({
          ...step,
          description:
            step.value === 'PLACED' && orderDate
              ? `Placed on ${formatDate(orderDate)}`
              : step.value === 'DELIVERED' && deliverDate
                ? `Delivered on ${formatDate(deliverDate)}`
                : step.value === 'SHIPPED' && deliverDate
                  ? `Estimated delivery ${formatDate(deliverDate)}`
                  : step.description,
        }));

  const currentStep = statusStep.findIndex(
    (step) => step.value === normalizedStatus
  );
  const visibleSteps = currentStep < 0
    ? [{ name: 'Order status unavailable', description: 'Refresh your order details or contact support.', value: 'UNKNOWN' }]
    : statusStep;

  return (
    <Box className="mx-auto my-10">
      {visibleSteps.map((step, index) => {
        const isCancelled = normalizedStatus === 'CANCELLED';
        const isCompleted = index <= currentStep;

        return (
          <div key={index} className="flex px-4">
            <div className="flex flex-col items-center">
              <Box
                className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                  isCancelled && isCompleted
                    ? 'bg-red-100 text-red-600'
                    : isCompleted
                    ? 'bg-teal-100 text-teal-500'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                {isCancelled && index === currentStep ? (
                  <CancelIcon />
                ) : isCompleted ? (
                  <CheckCircleIcon />
                ) : (
                  <div className="w-3 h-3 rounded-full bg-gray-400" />
                )}
              </Box>

              {index < statusStep.length - 1 && (
                <div
                  className={`w-[2px] h-20 ${
                    isCancelled && index < currentStep
                      ? 'bg-red-500'
                      : index < currentStep
                      ? 'bg-teal-500'
                      : 'bg-gray-300'
                  }`}
                />
              )}
            </div>

            <div className="pl-5 pb-10">
              <h1
                className={`font-medium ${
                  isCancelled && isCompleted
                    ? 'text-red-700'
                    : isCompleted
                    ? 'text-gray-700'
                    : 'text-gray-400'
                }`}
              >
                {step.name}
              </h1>

              <p
                className={`text-sm ${
                  isCancelled && isCompleted
                    ? 'text-red-400'
                    : 'text-gray-400'
                }`}
              >
                {step.description}
              </p>
            </div>
          </div>
        );
      })}
    </Box>
  );
};

export default OrderStepper;