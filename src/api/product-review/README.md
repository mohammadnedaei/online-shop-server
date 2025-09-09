# Product Review API

## Overview
The Product Review API manages customer reviews and ratings for products and variants. It includes moderation capabilities, reply systems, review analytics, and comprehensive review management features.

## Purpose
- Collect and manage customer product reviews
- Support 5-star rating system with detailed feedback
- Provide review moderation and approval workflows
- Enable review replies and conversations
- Generate review statistics and analytics
- Support review helpfulness voting

## Schema Structure

### Main Fields
- `rating` - Star rating 1-5 (required, integer)
- `title` - Review title/summary
- `body` - Review content (rich text)
- `status` - Review status: pending, approved, rejected, flagged
- `helpful_count` - Number of helpful votes (integer, default: 0)
- `reports` - Review reports/flags (JSON array)
- `moderation_notes` - Internal moderation notes (text)
- `author_id` - Review author identifier
- `author_name` - Author display name
- `author_email` - Author email (required)
- `verified_purchase` - Verified purchase flag (boolean)

### Relationships
- `product` - Many-to-one with product
- `variant` - Many-to-one with product-variant (optional)
- `parent` - Many-to-one with product-review (for replies)
- `replies` - One-to-many with product-review (replies to this review)

### Review Status Flow
- **pending** - Awaiting moderation
- **approved** - Visible to public
- **rejected** - Hidden with moderation notes
- **flagged** - Reported by users, needs review

## API Endpoints

### Standard CRUD Operations
- `GET /api/product-reviews` - List reviews (approved by default)
- `GET /api/product-reviews/:id` - Get single review
- `POST /api/product-reviews` - Create new review (with validation)
- `PUT /api/product-reviews/:id` - Update review
- `DELETE /api/product-reviews/:id` - Delete review

### Review Management
- `PUT /api/product-reviews/:id/approve` - Approve review
- `PUT /api/product-reviews/:id/reject` - Reject review with notes
- `POST /api/product-reviews/:id/flag` - Flag review for moderation
- `PUT /api/product-reviews/:id/helpful` - Mark review as helpful

### Review Interaction
- `POST /api/product-reviews/:id/reply` - Reply to a review
  - Body parameters:
    - `body` - Reply content (required)
    - `author_name` - Reply author name
    - `author_email` - Reply author email (required)

### Analytics & Statistics
- `GET /api/product-reviews/products/:productId/stats` - Get review statistics
  - Query parameters:
    - `variant` - Filter by specific variant

- `GET /api/product-reviews/moderation` - Get moderation queue
  - Query parameters:
    - `status` - Filter by status (default: pending)
    - `page/pageSize` - Pagination

## Features

### Enhanced Population
- Automatic population of product and variant information
- Approved replies included in review responses
- Product media for context

### Review Creation Validation
- Product ID required
- Rating must be 1-5 stars
- Author email required for contact
- Duplicate review prevention (same email + product/variant)
- Default status set to "pending" for moderation

### Review Statistics
Comprehensive statistics including:
- Total review count
- Average rating calculation
- Rating distribution (1-5 stars)
- Percentage distribution
- Calculated timestamps

### Moderation Features
- **Approval workflow**: Reviews start as pending
- **Rejection with notes**: Detailed moderation feedback
- **Flagging system**: User-reported problematic reviews
- **Moderation queue**: Centralized review management

### Reply System
- **Threaded conversations**: Replies linked to parent reviews
- **Moderated replies**: Replies also require approval
- **Author identification**: Clear attribution for replies

### Helpfulness Voting
- Users can mark reviews as helpful
- Helpful count tracking
- Sorting by helpfulness available

## Usage Examples

### Submit Product Review
```
POST /api/product-reviews
Content-Type: application/json

{
  "data": {
    "product": "prod_123",
    "variant": "var_456",
    "rating": 5,
    "title": "Excellent product!",
    "body": "Really happy with this purchase. Great quality and fast shipping.",
    "author_name": "John Doe",
    "author_email": "john@example.com"
  }
}
```

### Approve Review
```
PUT /api/product-reviews/review_123/approve
```

### Reject Review
```
PUT /api/product-reviews/review_123/reject
Content-Type: application/json

{
  "moderation_notes": "Contains inappropriate language"
}
```

### Flag Review
```
POST /api/product-reviews/review_123/flag
Content-Type: application/json

{
  "reason": "spam",
  "reporter_email": "reporter@example.com"
}
```

### Reply to Review
```
POST /api/product-reviews/review_123/reply
Content-Type: application/json

{
  "body": "Thank you for your feedback! We're glad you're satisfied.",
  "author_name": "Customer Service",
  "author_email": "support@company.com"
}
```

### Get Review Statistics
```
GET /api/product-reviews/products/prod_123/stats
```

## Response Examples

### Review with Replies
```json
{
  "data": {
    "id": "review_123",
    "rating": 5,
    "title": "Excellent product!",
    "body": "Really happy with this purchase...",
    "status": "approved",
    "helpful_count": 3,
    "author_name": "John Doe",
    "verified_purchase": true,
    "createdAt": "2024-01-15T10:00:00Z",
    "product": {
      "title": "Premium Coffee Beans"
    },
    "replies": [
      {
        "id": "reply_456",
        "body": "Thank you for your feedback!",
        "author_name": "Customer Service",
        "createdAt": "2024-01-15T14:00:00Z"
      }
    ]
  }
}
```

### Review Statistics
```json
{
  "data": {
    "total_reviews": 127,
    "average_rating": 4.3,
    "rating_distribution": {
      "1": 2,
      "2": 5,
      "3": 18,
      "4": 54,
      "5": 48
    },
    "percentage_distribution": {
      "1": 2,
      "2": 4,
      "3": 14,
      "4": 43,
      "5": 38
    },
    "calculated_at": "2024-01-15T10:30:00Z"
  }
}
```

## Review Moderation Workflow

### New Review Submission
1. Customer submits review
2. System validates required fields
3. Checks for duplicate reviews
4. Sets status to "pending"
5. Queues for moderation

### Moderation Process
1. Moderator reviews content
2. Approves appropriate reviews
3. Rejects inappropriate content with notes
4. Handles flagged reviews from users

### Review Publication
1. Approved reviews appear publicly
2. Replies can be added by customers or staff
3. Helpful voting enabled for approved reviews
4. Statistics updated automatically

## Data Flow
1. Reviews submitted by customers
2. Automatic validation and duplicate checking
3. Moderation queue management
4. Publication of approved content
5. Reply and interaction features
6. Statistical analysis and reporting

## Integration Points
- **Product/Variant**: Review association and context
- **Customer System**: Author identification and verification
- **Order System**: Verified purchase validation
- **Email System**: Review notifications
- **Moderation Tools**: Content review workflows
- **Analytics**: Review trend analysis

## Business Rules
- Only one review per email per product/variant
- Ratings must be 1-5 stars
- All reviews require moderation before publication
- Replies also require moderation
- Flagged reviews prioritized for review
- Helpful voting limited to approved reviews
- Review statistics calculated from approved reviews only

## Moderation Guidelines
- **Approve**: Genuine, helpful, appropriate content
- **Reject**: Spam, inappropriate language, fake reviews
- **Flag handling**: Investigate reported reviews promptly
- **Reply moderation**: Ensure professional, helpful responses

## Performance Considerations
- Review statistics cached for frequently accessed products
- Moderation queue paginated for large volumes
- Review search indexed for performance
- Batch operations for bulk moderation
- Archive old reviews for performance optimization

## Privacy & Security
- Email addresses not exposed in public responses
- Author names displayed but not required to be real names
- Moderation notes private to admin users
- Review flagging requires email for accountability
- Spam prevention through duplicate checking
