package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User,Long> {
User findByEmail(String email);

@Query("select distinct user from User user left join fetch user.addresses where user.email = :email")
User findWithAddressesByEmail(@Param("email") String email);
}
