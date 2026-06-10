# Database Schema

## Users
- id
- name
- email
- avatar
- password
- subscription_plan
- created_at

## Analysis
- id
- user_id
- room_type
- image_url
- score
- result_json
- created_at

## Reports
- id
- analysis_id
- pdf_url

## Subscriptions
- id
- user_id
- plan
- status
- expires_at

## Payments
- id
- user_id
- amount
- status
- payment_gateway

## UsageLogs
- id
- user_id
- analysis_id
- created_at
