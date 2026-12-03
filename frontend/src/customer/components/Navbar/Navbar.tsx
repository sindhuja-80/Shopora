import React from 'react'
import { Box } from '@mui/system'
import { Alert, Avatar, Button, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, List, ListItemButton, ListItemText, TextField, useMediaQuery, useTheme } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import SearchIcon from '@mui/icons-material/Search'
import { FavoriteBorder } from '@mui/icons-material'
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import Storefront from '@mui/icons-material/Storefront'
import CategorySheet from './CategorySheet'
import { mainCategory } from '../../../data/category/mainCategory'
import {useState} from "react"
import { useNavigate } from 'react-router-dom'
import { clearAuth } from '../../../api/authStorage'
import { useAuthRole } from '../../../api/useCustomerAuth'
import { searchProducts } from '../../../api/products'
import type { Product } from '../../../types/Product'
const Navbar = () => {
  const theme = useTheme();
  const isLarge = useMediaQuery(theme.breakpoints.up("lg"))
  const [selectedCategory,setSelectedCategory]=useState("men");
  const[showCategorySheet,SetShowCategorySheet]=useState(false);
  const navigate=useNavigate();
  const role = useAuthRole();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setSearchResults([]);
      setSearchError("Enter a product name or keyword to search.");
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      setSearchResults(await searchProducts(query));
    } catch (requestError) {
      setSearchResults([]);
      setSearchError(
        requestError instanceof Error ? requestError.message : "Product search failed."
      );
    } finally {
      setSearching(false);
    }
  };

  const openProduct = (product: Product) => {
    setSearchOpen(false);
    navigate(
      `/product-details/${encodeURIComponent(product.category?.categoryId || "all")}/${encodeURIComponent(product.title.trim().replace(/\s+/g, "-"))}/${product.id}`
    );
  };

  return (
    <>
      <Box className="sticky top-0 left-0 right-0 bg-white" sx={{zIndex:2}}>
        <div className='flex items-center justify-between px-5 lg:px-20 h-[70px] border-'>
          <div className='flex items-center gap-9'>
            <div className='flex items-center gap-2'>
           {
            !isLarge &&
               <IconButton>
                <MenuIcon></MenuIcon>
              </IconButton>
           }
              <h1 onClick={() => navigate('/')} className='logo cursor-pointer text-lg md:text-2xl text-[#00927c]'>Shopora</h1>
            </div>
            <ul className='flex items-centerfont-medium teaxt-gray-800 '>
              {mainCategory.map((item) => <li
              key={item.categoryId}
              onMouseLeave={()=>{
                SetShowCategorySheet(false);
              }}
              onMouseEnter={()=>{
                SetShowCategorySheet(true);
                setSelectedCategory(item.categoryId);
              }}
              className='mainCategory hover:text-primary-color hover:border-b-2 h-[70px] px-4 border-primary-color flex items-center '>{item.name}</li>)
              }

            </ul>
          </div>
          <div className='flex gap-1 lg:gap-6 '>
            <IconButton aria-label="Search products" onClick={() => setSearchOpen(true)}>
              <SearchIcon></SearchIcon>
            </IconButton>

            {role === "ROLE_CUSTOMER" ? (
              <Button
                onClick={() => navigate("/account/profile")}
                className="flex items-center gap-3"
              >
                <Avatar sx={{ width: 29, height: 29 }} />
                <span className="hidden lg:block font-semibold">Account</span>
              </Button>
            ) : role === "ROLE_SELLER" ? (
              <Button
                onClick={() => navigate("/seller")}
                className="flex items-center gap-3"
              >
                <Avatar sx={{ width: 29, height: 29 }} />
                <span className="hidden lg:block font-semibold">Seller</span>
              </Button>
            ) : role === "ROLE_ADMIN" ? (
              <Button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-3"
              >
                <Avatar sx={{ width: 29, height: 29 }} />
                <span className="hidden lg:block font-semibold">Admin</span>
              </Button>
            ) : (
              <Button onClick={() => navigate("/account/login")} variant="contained">
                Sign in
              </Button>
            )}
            {role && (
              <Button
                onClick={() => {
                  clearAuth();
                  navigate("/account/login");
                }}
              >
                Sign out
              </Button>
            )}
            <IconButton onClick={()=>navigate("/wishlist")}> 
              <FavoriteBorder sx={{ fontSize: 29 }} />
            </IconButton>
            <IconButton onClick={()=>navigate("/cart")}>
              <AddShoppingCartIcon sx={{ fontSize: 29 }} className='text-gray-700' />
            </IconButton>
            {
              !role && isLarge && <Button onClick={()=>navigate("/become-seller")} variant='outlined' startIcon={<Storefront></Storefront>}>Become Seller</Button>
            }
          </div>
        </div>
        {showCategorySheet &&
          <div
         onMouseLeave={()=>{
                SetShowCategorySheet(false);
              }}
              onMouseEnter={()=>{
                SetShowCategorySheet(true);
              }}
        className='categorySheet absolute top-[4.41rem] left-20 right-20 border'>
          <CategorySheet selectedCategory={selectedCategory} />
        </div>
        }
      </Box>
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Search products</DialogTitle>
        <DialogContent>
          <form onSubmit={(event) => void handleSearch(event)} className="flex gap-2 py-2">
            <TextField
              autoFocus
              fullWidth
              label="Product name or keyword"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <Button type="submit" variant="contained" disabled={searching}>
              Search
            </Button>
          </form>
          {searchError && <Alert severity="error" className="my-3">{searchError}</Alert>}
          {searching && <div className="flex justify-center p-5" role="status"><CircularProgress size={28} /></div>}
          {!searching && searchResults.length > 0 && (
            <List>
              {searchResults.map((product) => (
                <ListItemButton key={product.id} onClick={() => openProduct(product)}>
                  <ListItemText
                    primary={product.title}
                    secondary={`₹${product.sellingPrice.toLocaleString("en-IN")}`}
                  />
                </ListItemButton>
              ))}
            </List>
          )}
          {!searching && !searchError && searchQuery.trim() && searchResults.length === 0 && (
            <p className="py-4 text-center text-gray-600">No matching products found.</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Navbar
