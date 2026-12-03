import React from 'react';
import { Radio } from '@mui/material';

const AddressCard = () => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log(event.target.checked);
  };

  return (
    <div className="border rounded-md p-5">
      <div className="flex gap-2">
        <div>
          <Radio
            checked={true}
            onChange={handleChange}
            value="address"
            name="address-radio"
          />
        </div>
        <div className="space-y-3 pt-1">
          <h1 className="font-semibold">Sindhu Reddy</h1>
          <p className="max-w-[500px]">
            SSN Engineering College, near Santhanuthalapadu, Kurnool Road, Ongole-523225
          </p>
          <p>
            <strong>Mobile:</strong> 8309632155
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddressCard;