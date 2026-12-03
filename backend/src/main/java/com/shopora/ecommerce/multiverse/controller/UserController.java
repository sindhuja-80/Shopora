package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Address;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.AddressRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import com.shopora.ecommerce.multiverse.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@RestController
@RequiredArgsConstructor
public class UserController {
  private final UserService userService;
  private final UserRepository userRepository;
  private final AddressRepository addressRepository;

    @GetMapping("/users/profile")
    public ResponseEntity<CustomerProfileResponse> createUserHandler(@RequestHeader("Authorization")String jwt) throws Exception {
        User authenticatedUser=userService.findUserByJwtToken(jwt);
        User user=userRepository.findWithAddressesByEmail(authenticatedUser.getEmail());

        return ResponseEntity.ok(new CustomerProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobile(),
                user.getAge(),
                user.getAddresses().stream().map(AddressResponse::from).toList()
        ));
    }

    @PatchMapping("/users/profile")
    public ResponseEntity<User> updateUserProfile(
            @RequestHeader("Authorization") String jwt,
            @RequestBody UpdateUserProfileRequest request
    ) throws Exception {
        if (request.mobile() == null || !request.mobile().matches("^[6-9][0-9]{9}$")) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number.");
        }

        User user = userService.findUserByJwtToken(jwt);
        user.setMobile(request.mobile());
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/users/addresses")
    public ResponseEntity<AddressResponse> addAddress(
            @RequestHeader("Authorization") String jwt,
            @RequestBody AddressRequest request
    ) throws Exception {
        User authenticatedUser = userService.findUserByJwtToken(jwt);
        User user = userRepository.findWithAddressesByEmail(authenticatedUser.getEmail());
        Address address = request.toAddress();
        validateAddress(address);
        address = addressRepository.save(address);
        user.getAddresses().add(address);
        userRepository.save(user);
        return ResponseEntity.ok(AddressResponse.from(address));
    }

    @PutMapping("/users/addresses/{addressId}")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable Long addressId,
            @RequestHeader("Authorization") String jwt,
            @RequestBody AddressRequest request
    ) throws Exception {
        User authenticatedUser = userService.findUserByJwtToken(jwt);
        User user = userRepository.findWithAddressesByEmail(authenticatedUser.getEmail());
        Address address = user.getAddresses().stream()
                .filter(savedAddress -> Objects.equals(savedAddress.getId(), addressId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Saved address was not found."));
        Address updatedAddress = request.toAddress();
        validateAddress(updatedAddress);
        user.getAddresses().remove(address);
        address.setName(updatedAddress.getName());
        address.setMobile(updatedAddress.getMobile());
        address.setAddress(updatedAddress.getAddress());
        address.setLocality(updatedAddress.getLocality());
        address.setCity(updatedAddress.getCity());
        address.setState(updatedAddress.getState());
        address.setPincode(updatedAddress.getPincode());
        user.getAddresses().add(address);
        userRepository.save(user);
        return ResponseEntity.ok(AddressResponse.from(address));
    }

    private static void validateAddress(Address address) {
        if (address.getName().isBlank()
                || address.getAddress().isBlank()
                || address.getLocality().isBlank()
                || address.getCity().isBlank()
                || address.getState().isBlank()
                || !address.getMobile().matches("^[6-9][0-9]{9}$")
                || !address.getPincode().matches("^[1-9][0-9]{5}$")) {
            throw new IllegalArgumentException("Enter a complete address with a valid mobile number and PIN code.");
        }
    }

    public record AddressRequest(
            String name,
            String locality,
            String address,
            String city,
            String state,
            String pincode,
            String mobile
    ) {
        private Address toAddress() {
            Address result = new Address();
            result.setName(Objects.requireNonNullElse(name, "").trim());
            result.setLocality(Objects.requireNonNullElse(locality, "").trim());
            result.setAddress(Objects.requireNonNullElse(address, "").trim());
            result.setCity(Objects.requireNonNullElse(city, "").trim());
            result.setState(Objects.requireNonNullElse(state, "").trim());
            result.setPincode(Objects.requireNonNullElse(pincode, "").trim());
            result.setMobile(Objects.requireNonNullElse(mobile, "").trim());
            return result;
        }
    }

    public record UpdateUserProfileRequest(String mobile) {
    }

    public record CustomerProfileResponse(
            Long id,
            String fullName,
            String email,
            String mobile,
            Integer age,
            List<AddressResponse> addresses
    ) {
    }

    public record AddressResponse(
            Long id,
            String name,
            String locality,
            String address,
            String city,
            String state,
            String pincode,
            String mobile
    ) {
        private static AddressResponse from(Address address) {
            return new AddressResponse(
                    address.getId(),
                    address.getName(),
                    address.getLocality(),
                    address.getAddress(),
                    address.getCity(),
                    address.getState(),
                    address.getPincode(),
                    address.getMobile()
            );
        }
    }
}
