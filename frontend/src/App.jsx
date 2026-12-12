import "./App.css";
import React, { Suspense, lazy, useEffect } from "react";
import LoadingPage from "./components/shared/LoadingPage";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { trackPageview } from "./utils/analytics";
import CookieBanner from "./components/CookieBanner";
import SessionResume from "./components/SessionResume";
// import StickyMobileCTA from "./components/StickyMobileCTA";

import Navbar from "./Component/Navbar/Navbar";
import Footer from "./Component/Footer/Footer";
import ScrollProgress from "./Component/ScrollProgress";
import ScrollToTopHandler from "./Component/ScrollToTopHandler";

// Route-level code splitting: each page becomes its own chunk so the
// initial bundle stays lean. Layouts/chrome stay eager (tiny).
const Home = lazy(() => import("./Pages/Home/Home"));
const GuestBookingPage = lazy(() => import("./Pages/guest/GuestBookingPage"));
const CarTypePage = lazy(() => import("./Pages/guest/CarTypePage"));
const ConfirmPage = lazy(() => import("./Pages/guest/ConfirmPage"));
const WaitingPage = lazy(() => import("./Pages/guest/WaitingPage"));
const GuestBookingLookup = lazy(() => import("./Pages/guest/GuestBookingLookup"));
const Login = lazy(() => import("./Component/Login/Login"));
const About = lazy(() => import("./Pages/AboutUs/About"));
const TariffChart = lazy(() => import("./Pages/Tariff_Chart/TariffChart"));
const AttachVehicle = lazy(() => import("./Pages/Vehicles/Vehicles"));
const ContactUs = lazy(() => import("./Pages/Contact_Us/ContactUs"));
const PopularRoutes = lazy(() => import("./Pages/PopularRoutes/PopularRoutes"));
const AirportTransfers = lazy(() => import("./Pages/AirportTransfers/AirportTransfers"));
const Info = lazy(() => import("./Pages/Info/Info"));
const RouteDetail = lazy(() => import("./Pages/RouteDetail/RouteDetail"));
const AirportDetail = lazy(() => import("./Pages/AirportDetail/AirportDetail"));
const InfoDetail = lazy(() => import("./Pages/InfoDetail/InfoDetail"));
const Services = lazy(() => import("./Pages/Services/Services"));
const BookingDetailsPage = lazy(() => import("./Pages/booking/BookingDetailsPage"));
const BookingActionRedirect = lazy(() => import("./Pages/booking/BookingActionRedirect"));

const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminDashboard = lazy(() => import("./Pages/admin/AdminDashboard"));
const AdminCustomerBookings = lazy(() => import("./Pages/admin/AdminCustomerBookings"));
const AdminCustomerBookingRequests = lazy(() => import("./Pages/admin/AdminCustomerBookingRequests"));
const AdminInstantBookings = lazy(() => import("./Pages/admin/AdminInstantBookings"));
const AdminInstantBookingRequests = lazy(() => import("./Pages/admin/AdminInstantBookingRequests"));
const AdminVisitors = lazy(() => import("./Pages/admin/AdminVisitors"));
const ManageCustomers = lazy(() => import("./Pages/admin/ManageCustomers"));
const ManageDrivers = lazy(() => import("./Pages/admin/ManageDrivers"));
const ManageVehicles = lazy(() => import("./Pages/admin/ManageVehicles"));
const ManageWithdrawals = lazy(() => import("./Pages/admin/ManageWithdrawals"));
const ManageReviews = lazy(() => import("./Pages/admin/ManageReviews"));
const AdminNotifications = lazy(() => import("./Pages/admin/AdminNotifications"));
const AdminProfile = lazy(() => import("./Pages/admin/AdminProfile"));

const CustomerLayout = lazy(() => import("./layouts/CustomerLayout"));
const CustomerDashboard = lazy(() => import("./Pages/customer/CustomerDashboard"));
const BookRide = lazy(() => import("./Pages/customer/BookRide"));
const RideHistory = lazy(() => import("./Pages/customer/RideHistory"));
const CurrentRideCustomer = lazy(() => import("./Pages/customer/CurrentRideCustomer"));
const CustomerBookings = lazy(() => import("./Pages/customer/CustomerBookings"));
const Payments = lazy(() => import("./Pages/customer/Payments"));
const WalletPage = lazy(() => import("./Pages/customer/WalletPage"));
const CustomerReviews = lazy(() => import("./Pages/customer/CustomerReviews"));
const Notifications = lazy(() => import("./Pages/customer/Notifications"));
const FavoriteLocations = lazy(() => import("./Pages/customer/FavoriteLocations"));
const Invoices = lazy(() => import("./Pages/customer/Invoices"));
const Profile = lazy(() => import("./Pages/customer/Profile"));

const DriverLayout = lazy(() => import("./layouts/DriverLayout"));
const DriverDashboard = lazy(() => import("./Pages/driver/DriverDashboard"));
const DriverInstantBookings = lazy(() => import("./Pages/driver/DriverInstantBookings"));
const DriverCustomerRequests = lazy(() => import("./Pages/driver/DriverCustomerRequests"));
const DriverMyBookings = lazy(() => import("./Pages/driver/DriverMyBookings"));
const DriverBookingDetail = lazy(() => import("./Pages/driver/DriverBookingDetail"));
const CurrentRide = lazy(() => import("./Pages/driver/CurrentRide"));
const DriverHistory = lazy(() => import("./Pages/driver/DriverHistory"));
const Earnings = lazy(() => import("./Pages/driver/Earnings"));
const DriverWallet = lazy(() => import("./Pages/driver/DriverWallet"));
const DriverReviews = lazy(() => import("./Pages/driver/DriverReviews"));
const DriverNotifications = lazy(() => import("./Pages/driver/DriverNotifications"));
const DriverProfilePage = lazy(() => import("./Pages/driver/DriverProfilePage"));
const DriverDocuments = lazy(() => import("./Pages/driver/DriverDocuments"));

const DriverRegister = lazy(() => import("./Pages/driver-auth/DriverRegister"));
const DriverLogin = lazy(() => import("./Pages/driver-auth/DriverLogin"));
const DriverContinue = lazy(() => import("./Pages/driver-auth/DriverContinue"));
const NotFound = lazy(() => import("./Pages/NotFound"));
const Unauthorized = lazy(() => import("./Pages/Unauthorized"));
const ForgotPassword = lazy(() => import("./Pages/Auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./Pages/Auth/ResetPassword"));
const OtpVerification = lazy(() => import("./Pages/Auth/OtpVerification"));
const NewPassword = lazy(() => import("./Pages/Auth/NewPassword"));

const PageFallback = () => <LoadingPage />;

// Fires a GA4 pageview on every client-side navigation (no-op until the
// visitor accepts cookies in <CookieBanner /> — see utils/analytics.js).
const RouteTracker = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    trackPageview(`${pathname}${search}`);
  }, [pathname, search]);
  return null;
};

// Toasts are global, so they can't live in a route-level provider scope.
// One palette across the app now: editorial paper.
const ToastHost = () => {
  return (
    <Toaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 3500,
        style: {
          background: "#ffffff",
          color: "#1a1a1a",
          border: "1px solid #e0e0e0",
          borderRadius: "6px",
          boxShadow: "0 12px 32px rgba(26, 26, 26, 0.12)",
          fontFamily: 'Lato, ui-sans-serif, system-ui, sans-serif',
          fontSize: "14px",
          maxWidth: "min(92vw, 420px)",
        },
        success: {
          iconTheme: { primary: "#800000", secondary: "#ffffff" },
        },
        error: {
          iconTheme: { primary: "#b91c1c", secondary: "#ffffff" },
        },
      }}
    />
  );
};

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white font-editorial-body flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-editorial text-2xl font-bold text-ed-ink">Something went wrong</p>
          <p className="text-sm text-ed-ink-soft/80">Please refresh the page and try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-[6px] bg-ed-ink px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-ed-wine"
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTopHandler />
      <ScrollProgress />
      <RouteTracker />
      <SessionResume />

      <RouteErrorBoundary>
        <Suspense fallback={<PageFallback />}>
          <Routes>
        {/* Public routes — indexable, each page sets its own <SEO> + JSON-LD */}
        <Route path="/" element={<><Navbar variant="editorial" /><Home /><Footer variant="editorial" /></>} />
        <Route path="/booking" element={<GuestBookingPage />} />
        {/* Private/auth/sensitive routes — noindex is emitted at page level
            (<SEO noindex> in CarTypePage/ConfirmPage/WaitingPage, Login,
            ForgotPassword/OtpVerification/NewPassword/ResetPassword,
            DriverLogin/DriverRegister/DriverContinue) and at layout level
            (AdminLayout/CustomerLayout/DriverLayout each render
            <SEO noindex>), so crawlers never index dashboards or flows. */}
        <Route path="/booking/vehicles" element={<CarTypePage />} />
        <Route path="/booking/confirm" element={<ConfirmPage />} />
        <Route path="/booking/waiting" element={<WaitingPage />} />
        <Route path="/booking/my-booking" element={<GuestBookingLookup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<OtpVerification />} />
        <Route path="/new-password" element={<NewPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/about" element={<><Navbar variant="editorial" /><About /><Footer variant="editorial" /></>} />
        <Route path="/tariff" element={<><Navbar variant="editorial" /><TariffChart /><Footer variant="editorial" /></>} />
        <Route path="/vehicles" element={<><Navbar variant="editorial" /><AttachVehicle /><Footer variant="editorial" /></>} />
        <Route path="/services" element={<><Navbar variant="editorial" /><Services /><Footer variant="editorial" /></>} />
        <Route path="/contact" element={<><Navbar variant="editorial" /><ContactUs /><Footer variant="editorial" /></>} />
        <Route path="/popular-routes" element={<><Navbar variant="editorial" /><PopularRoutes /><Footer variant="editorial" /></>} />
        <Route path="/routes/:slug" element={<><Navbar variant="editorial" /><RouteDetail /><Footer variant="editorial" /></>} />
        <Route path="/airport-transfers" element={<><Navbar variant="editorial" /><AirportTransfers /><Footer variant="editorial" /></>} />
        <Route path="/airport/:code" element={<><Navbar variant="editorial" /><AirportDetail /><Footer variant="editorial" /></>} />
        <Route path="/info" element={<><Navbar variant="editorial" /><Info /><Footer variant="editorial" /></>} />
        <Route path="/info/:topic" element={<><Navbar variant="editorial" /><InfoDetail /><Footer variant="editorial" /></>} />
        

        {/* Driver auth */}
        <Route path="/driver/continue" element={<><Navbar variant="editorial" /><DriverContinue /><Footer variant="editorial" /></>} />
        <Route path="/driver/register" element={<DriverRegister />} />
        <Route path="/driver/login" element={<DriverLogin />} />
        {/* 401 — role-aware: wrong role lands here, guests are sent to login by guards */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Admin dashboard */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="customers" element={<ManageCustomers />} />
          <Route path="drivers" element={<ManageDrivers />} />
          <Route path="vehicles" element={<ManageVehicles />} />
          <Route path="bookings" element={<AdminCustomerBookings />} />
          <Route path="bookings/:id" element={<BookingDetailsPage />} />
          {/* WhatsApp template landing (Meta appends the id with no
              separator, so action rides in the path, not the query). */}
          <Route path="booking-action/:action/:id" element={<BookingActionRedirect />} />
          <Route path="booking-requests" element={<AdminCustomerBookingRequests />} />
          <Route path="instant-bookings" element={<AdminInstantBookings />} />
          <Route path="instant-bookings/requests" element={<AdminInstantBookingRequests />} />
          <Route path="visitors" element={<AdminVisitors />} />
          <Route path="withdrawals" element={<ManageWithdrawals />} />
          <Route path="reviews" element={<ManageReviews />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* Customer dashboard */}
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="book" element={<BookRide />} />
          <Route path="current-ride" element={<CurrentRideCustomer />} />
          <Route path="bookings" element={<CustomerBookings />} />
          <Route path="bookings/:id" element={<BookingDetailsPage />} />
          <Route path="history" element={<RideHistory />} />
          <Route path="payments" element={<Payments />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="reviews" element={<CustomerReviews />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="favorites" element={<FavoriteLocations />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Driver dashboard */}
        <Route path="/driver" element={<DriverLayout />}>
          <Route index element={<DriverDashboard />} />
          <Route path="instant-bookings" element={<DriverInstantBookings />} />
          <Route path="customer-requests" element={<DriverCustomerRequests />} />
          <Route path="my-bookings" element={<DriverMyBookings />} />
          {/* Legacy alias — old bookmarks land on the instant feed. */}
          <Route path="bookings" element={<DriverInstantBookings />} />
          <Route path="bookings/:id" element={<DriverBookingDetail />} />
          <Route path="ride" element={<CurrentRide />} />
          <Route path="history" element={<DriverHistory />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="wallet" element={<DriverWallet />} />
          <Route path="reviews" element={<DriverReviews />} />
          <Route path="notifications" element={<DriverNotifications />} />
          <Route path="profile" element={<DriverProfilePage />} />
          <Route path="documents" element={<DriverDocuments />} />
        </Route>
        <Route path="*" element={<><Navbar variant="editorial" /><NotFound /><Footer variant="editorial" /></>} />
          </Routes>
          {/* <StickyMobileCTA /> */}
          <CookieBanner />
          <ToastHost />
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
