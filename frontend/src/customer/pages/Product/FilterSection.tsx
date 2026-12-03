import {
  Button,
  Divider,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material'
import {colors} from '../../../data/filter/colors'
import {price} from '../../../data/filter/price'
import { teal } from '@mui/material/colors'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { discount } from '../../../data/filter/discount'
import type { ChangeEvent } from 'react'
const FilterSection = () => {
  const [expandColor,setExpandColor]=useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const handleColorToggle=()=>{
    setExpandColor(!expandColor);
  }
 const updateFilterParams = (e: ChangeEvent<HTMLInputElement>) => {
    const { value, name } = e.target;
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set(name, value);
    } else {
      nextParams.delete(name);
    }

    setSearchParams(nextParams);
  };
  const clearAllFilters = () => {
  setSearchParams({});
};
  return (
    <div className='-z-50 space-y-5 bg-white'>
      <div className='flex items-center justify-between h-[40px] px-9 lg:border-r'>
        <p className='text-lg font-semibold'>Filters</p>
        <Button size='small' className='text-teal-600 cursor-pointer font-semibold' onClick={clearAllFilters}>
          Clear all
        </Button>
      </div>
      <Divider />
     <div className="px-9 space-y-9">
       <section className='flex flex-col gap-5 px-9 py-5 lg:border-r'>
        <FormControl>
          <FormLabel
          className='text-2xl font-semibold' id='price' sx={{
            fontSize:"16px",
            fontWeight:"bold",
            color:teal[500],
            paddingBottom:"14px"
          }}
          >Color</FormLabel>
          <RadioGroup
             value={searchParams.get('color') || ''}
            onChange={updateFilterParams}
            name="color"
            aria-labelledby='color'
          >
            {colors.slice(0,expandColor?colors.length:5).map((item)=><FormControlLabel  control={<Radio />}  key={item.name}
                value={item.name} label={
              <div className='flex items-center gap-3'>
                <p>{item.name}</p>
              <p style={{backgroundColor:item.hex}} 
              className={`h-5 w-5 rounded-full ${item.name==="White"?"border":""}`}></p></div>
            } />
         )
            }
           
             </RadioGroup>
        </FormControl>
        <Button size='small' className='text-teal-600 cursor-pointer font-semibold' onClick={handleColorToggle}>{expandColor?"Show less":"Show more"}</Button>
      </section>
      <Divider></Divider>
       <section className='flex flex-col gap-5 px-9 py-5 lg:border-r'>
        <FormControl>
          <FormLabel
          className='text-2xl font-semibold' id='discount' sx={{
            fontSize:"16px",
            fontWeight:"bold",
            color:teal[500],
            paddingBottom:"14px"
          }}
          >Price</FormLabel>
          <RadioGroup
          onChange={updateFilterParams}
            name="price"
            aria-labelledby='price'
             value={searchParams.get('price') || ''}
          >
            {price.map((item,index)=><FormControlLabel  control={<Radio />}  key={item.name}
                value={item.name} label={item.name} />
         )
            }
             </RadioGroup>
        </FormControl>
      </section>
      <Divider></Divider>
       <section className='flex flex-col gap-5 px-9 py-5 lg:border-r'>
        <FormControl>
          <FormLabel
          className='text-2xl font-semibold' id='color' sx={{
            fontSize:"16px",
            fontWeight:"bold",
            color:teal[500],
            paddingBottom:"14px"
          }}
          >Discount</FormLabel>
          <p className="text-sm text-gray-500" role="status">
            Discount filtering is temporarily unavailable.
          </p>
          <RadioGroup
            name="discount"
            aria-labelledby='discount'
          >
            {discount.map((item)=><FormControlLabel  control={<Radio size="small" disabled />}  key={item.value}
                value={item.value} label={item.name} />
         )
            }
             </RadioGroup>
        </FormControl>
       
      </section>
     </div>
    </div>
  )
}

export default FilterSection
