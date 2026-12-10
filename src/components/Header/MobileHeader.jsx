import React, { useCallback, useEffect, useState } from "react";
import { CircleUserRound, Grid2X2, Home, Menu, Search, ShoppingBasket, Store } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getMenuCategories } from "../../services/categoryApi";
import { useAuth } from "../../context/AuthContext";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import BrandMark from "../BrandMark";
import MobileMenuDrawer from "./MobileMenuDrawer";

export default function MobileHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { items: cartItems } = useSelector((state) => state.cart);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const { data: menuItems = [], isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
  });

  const { data: storeSettings } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });

  const combosOn = useCombosEnabled();
  const isWalletEnabled = storeSettings?.walletEnabled !== false && storeSettings?.modules?.wallet !== false;
  const isWishlistEnabled = storeSettings?.wishlistEnabled !== false && storeSettings?.modules?.wishlist !== false;

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.key]);


  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/signin");
  };

  const handleProfileClick = () => {
    setIsMenuOpen(false);
    if (user) navigate("/profile");
    else navigate("/signin?redirect=/profile");
  };

  const isActive = (tab) => {
    const path = location.pathname;
    if (tab === "home") return path === "/";
    if (tab === "search") return path === "/search";
    if (tab === "shop") return path.startsWith("/new-product");
    if (tab === "account") return path.startsWith("/profile") || path.startsWith("/signin");
    return false;
  };

  const bottomItemClass = (active) =>
    `flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-[10px] font-semibold leading-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-secondary-200 motion-safe:transition-colors ${
      active
        ? "bg-linear-to-br from-secondary-100 to-secondary-400 text-brand-dark shadow-[inset_0_1px_0_#ffffff80,0_3px_10px_#21081866] min-[390px]:flex-[1.45] min-[390px]:flex-row min-[390px]:gap-1.5"
        : "text-primary-100 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="w-full bg-brand-bg md:hidden">
      <header className="fixed inset-x-0 top-0 z-[90] border-b border-secondary-200/70 bg-brand-bg/95 shadow-[0_5px_20px_rgba(139,30,30,0.09)] backdrop-blur-xl">
        <div className="grid h-[72px] grid-cols-[44px_1fr_auto] items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className="grid h-10 w-10 place-items-center rounded-full border border-secondary-200 bg-secondary-50 text-[#321024] transition active:scale-95"
            aria-label="Open menu"
          >
            <Menu size={22} strokeWidth={1.8} />
          </button>

          <BrandMark size="sm" className="mx-auto min-w-0 justify-center gap-2" />

          <div className="flex items-center gap-1.5">
            <Link
              to="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-full text-brand-text transition hover:bg-secondary-50 hover:text-[#321024] active:scale-95"
              aria-label="Open cart"
            >
              <ShoppingBasket size={24} strokeWidth={1.7} />
              {totalQuantity > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="h-[72px]" />

      <nav aria-label="Mobile shortcuts" className="pointer-events-none fixed inset-x-0 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-[80] px-3">
        <div className="pointer-events-auto mx-auto flex max-w-[430px] items-center gap-0.5 rounded-full border border-secondary-400/55 bg-linear-to-r from-brand-dark via-primary-800 to-brand-dark p-1.5 shadow-[0_10px_26px_#39152b52]">
          <Link to="/" aria-current={isActive("home") ? "page" : undefined} className={bottomItemClass(isActive("home"))}>
            <Home size={19} strokeWidth={1.9} aria-hidden="true" />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className={bottomItemClass(isMenuOpen)}
          >
            <Grid2X2 size={19} strokeWidth={1.9} aria-hidden="true" />
            <span>Menu</span>
          </button>

          <Link
            to="/search"
            className={bottomItemClass(isActive("search"))}
            aria-label="Search products"
            aria-current={isActive("search") ? "page" : undefined}
          >
            <Search size={19} strokeWidth={1.9} aria-hidden="true" />
            <span>Search</span>
          </Link>

          <Link to="/new-products" aria-current={isActive("shop") ? "page" : undefined} className={bottomItemClass(isActive("shop"))}>
            <Store size={19} strokeWidth={1.9} aria-hidden="true" />
            <span>Shop</span>
          </Link>

          <Link
            to={user ? "/profile" : "/signin?redirect=/profile"}
            aria-current={isActive("account") ? "page" : undefined}
            className={bottomItemClass(isActive("account"))}
          >
            <CircleUserRound size={19} strokeWidth={1.9} aria-hidden="true" />
            <span>Account</span>
          </Link>
        </div>
      </nav>

      <MobileMenuDrawer
        open={isMenuOpen}
        onClose={closeMenu}
        onProfileClick={handleProfileClick}
        onLogout={handleLogout}
        user={user}
        categories={menuItems}
        loading={isLoading}
        error={isError}
        combosOn={combosOn}
        wishlistOn={isWishlistEnabled}
        walletOn={isWalletEnabled}
      />
    </div>
  );
}
