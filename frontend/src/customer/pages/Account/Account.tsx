import React from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider } from '@mui/material';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Orders from './Orders';
import OrderDetails from './OrderDetails';
import UserDetails from './UserDetails';
import Address from './Address';
import CustomerLogin from './CustomerLogin';
import { clearAuth } from '../../../api/authStorage';
import { useAuthRole } from '../../../api/useCustomerAuth';
const menuItems = [
  { label: 'Profile', path: '/account/profile' },
  { label: 'Orders', path: '/account/orders' },
  { label: 'Addresses', path: '/account/addresses' },
  { label: 'Sign out', path: '/logout' },
];

const Account = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const role = useAuthRole();
  const [confirmSignOut, setConfirmSignOut] = React.useState(false);
  const isCustomer = role === 'ROLE_CUSTOMER';
  const requestedNext = searchParams.get('next');
  const safeNext =
    requestedNext?.startsWith('/account/') && !requestedNext.startsWith('//')
      ? requestedNext
      : '/account/profile';

  const isOrderDetails = /^\/account\/orders\/[^/]+$/.test(
    location.pathname
  );
    const isLogin = location.pathname === '/account/login';
    const isProfile = location.pathname === '/account/profile';
    const isAddresses = location.pathname === '/account/addresses';
  const finishSignOut = () => {
    clearAuth();
    navigate('/account/login', { replace: true });
  };
  const handleClick = (item: (typeof menuItems)[number]) => {
    if (item.path === '/logout') {
      setConfirmSignOut(true);
    } else {
      navigate(item.path);
    }
  };
  const signOutDialog = (
    <Dialog open={confirmSignOut} onClose={() => setConfirmSignOut(false)}>
      <DialogTitle>Sign out of Shopora?</DialogTitle>
      <DialogContent>
        You will need to sign in again to view your account and orders.
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setConfirmSignOut(false)}>Stay signed in</Button>
        <Button color="error" onClick={finishSignOut}>Sign out</Button>
      </DialogActions>
    </Dialog>
  );

  if (isLogin && isCustomer) {
    return <Navigate to={safeNext} replace />;
  }

  if (isLogin && role) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert
          severity="info"
          action={
            <Button
              color="inherit"
              onClick={() => setConfirmSignOut(true)}
            >
              Sign out to switch account
            </Button>
          }
        >
          You are signed in as a {role === 'ROLE_SELLER' ? 'seller' : 'administrator'}. One account role can be active at a time.
        </Alert>
        {signOutDialog}
      </main>
    );
  }

  if (!isLogin && !isCustomer) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert
          severity="info"
          action={
            <Button
              color="inherit"
              onClick={() =>
                navigate(
                  `/account/login?next=${encodeURIComponent(
                    `${location.pathname}${location.search}`
                  )}`
                )
              }
            >
              Sign in
            </Button>
          }
        >
          Sign in with a customer account to view your account.
        </Alert>
      </main>
    );
  }

  return (
    isLogin ? <CustomerLogin /> :
    <div className="pt-10 px-5 sm:px-10 md:px-60 lg:px-60 min-h-screen mt-10">
      <div>
        <h1 className="text-2xl font-bold pb-4">My account</h1>
      </div>

      <Divider />

      <div className="grid grid-cols-1 lg:grid-cols-3 lg:min-h-[78vh]">
        <section className="col-span-1 lg:border-r lg:pr-5 py-5 h-full">
          {menuItems.map((item) => (
            <div
              key={item.path}
              className={`py-2 hover:bg-primary-color hover:text-white cursor-pointer px-3 rounded-md ${
                location.pathname === item.path ||
                (item.path === '/account/orders' && isOrderDetails)
                  ? 'bg-teal-700 text-white'
                  : ''
              }`}
              onClick={() => handleClick(item)}
            >
              <p>{item.label}</p>
            </div>
          ))}
        </section>

        <section className="col-span-2 lg:pl-5 py-5">
          {isOrderDetails ? (
            <OrderDetails />
          ) : isProfile ? (
            <UserDetails />
          ) : isAddresses ? (
            <Address />
          ) : (
            <Orders />
          )}
        </section>
      </div>
      {signOutDialog}
    </div>
  );
};

export default Account;