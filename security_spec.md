# AutoGear Pro Security Specification

## Data Invariants
1. **User Ownership**: Only the authenticated user can access their own profile and cart.
2. **Product Readability**: Products are globally readable, but only admins can create/update/delete them.
3. **Cart Integrity**: A cart item's `productId` must correspond to a real product.
4. **Order Immutability**: Once an order is marked as `paid`, it cannot be modified by the user (except for shipping updates if allowed).
5. **Review Validation**: A user can only review a product if they are authenticated, and they can only edit/delete their own reviews.

## The Dirty Dozen Payloads (Target: DENIED)

1. **Identity Spoofing**: Attempt to create a user profile with a UID that doesn't match `request.auth.uid`.
2. **Privilege Escalation**: Attempt to set `isAdmin: true` on own user profile.
3. **Price Manipulation**: Attempt to create an order with a `totalAmount` that doesn't match the calculated items (though hard to enforce in rules without `get()`, we can at least block updates to totals).
4. **Foreign Cart Write**: User A attempts to write to User B's cart.
5. **Phantom Product review**: Creating a review for a non-existent product ID (guarded by path variable context).
6. **Bypassing Validation**: Sending a product with a 1MB description string.
7. **Role Hijacking**: User attempting to update a product price.
8. **Rating Poisoning**: Sending a review rating of 100 (valid range 1-5).
9. **State Shortcut**: Attempting to set order status to `shipped` direct from `pending`.
10. **Shadow Key injection**: Adding a `couponCode` field to a product where it's not expected.
11. **Email Spoofing**: Signed in with unverified email attempting to write an order (if verification is mandated).
12. **Orphaned Write**: Creating a cart item for a product id that doesn't exist.

## Test Runner
Testing will be performed via the Firebase Rules Emulator (conceptually verified by the rule logic).
