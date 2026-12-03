package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.User;

public interface UserService {
     User findUserByJwtToken(String jwt) throws Exception;
     User findUserByEmail(String email) throws Exception;

}
