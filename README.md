# Nigehbaan UniCare

University Maintenance Complaint System for **Barani Institute of Sciences, Sahiwal Campus** (PMAS Arid Agriculture University campus managed by Barani).

Students report campus maintenance problems with a photo and exact location. Administrators review, reply, assign departments and staff duties, approve accounts and monitor progress. Maintenance staff see complaints for their relevant department, reply to students and update repair status. Students track every reply and status change through a unique reference number.

## Technology

- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Bootstrap Icons
- Firebase-ready configuration file (`js/firebase-config.js`)

The current build runs in an interactive local demo mode using browser `localStorage`, so every workflow can be tested before Firebase is connected.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `student@unicare.edu` | `Student@123` |
| Administrator | `admin@unicare.edu` | `Admin@123` |
| Maintenance Staff | `staff@unicare.edu` | `Staff@123` |

Each account must use its own login tab. New student accounts are active immediately. New staff and administrator accounts remain pending until an administrator approves them from **Users & Duties**.

## Main workflows

### Student
- Register and sign in
- Submit complaint with category, building, room, priority, description and photo
- Receive a unique reference number
- Track status timeline
- Reply to management and department staff
- Confirm resolved repairs and rate service

### Administrator
- View all complaints and analytics
- Reply to students
- Assign department, specific staff member and priority
- Reject invalid complaints with a reason
- Verify resolved work and mark it completed
- Add students, staff and administrators
- Approve, deactivate or remove users
- Assign staff duties and change departments
- Monitor departments and workload

### Maintenance Staff
- View complaints belonging to their department
- See assigned duties and tasks
- Reply to students and management
- Mark work In Progress or Resolved with remarks
- Review completed work history

## Complaint statuses

`Submitted → Assigned → In Progress → Resolved → Completed`

Invalid or duplicate complaints can be marked `Rejected` with a recorded reason.

## Firebase connection plan

When the Firebase project is available:

1. Enable **Firebase Authentication** with Email/Password.
2. Create **Cloud Firestore** collections:
   - `users`
   - `departments`
   - `categories`
   - `buildings`
   - `complaints`
   - `complaintUpdates`
   - `notifications`
   - `counters`
3. Enable **Firebase Storage** for complaint photos.
4. Add the Firebase web configuration to `js/firebase-config.js`.
5. Replace the local data functions in `js/app.js` with Firebase Auth, Firestore and Storage calls.
6. Add Firestore and Storage security rules so:
   - Students can access only their own complaints.
   - Staff can access only their department's complaints.
   - Only administrators can assign complaints and manage users/duties.
   - Staff/admin self-registration remains pending until approved.

Never commit a Firebase service-account key or private password. The public Firebase web configuration is designed for frontend use, but security rules are essential.

## Campus images

Campus photographs in `assets/images/` were sourced from public web listings for Barani Institute of Sciences, Sahiwal Campus, for this academic project prototype. Replace them with officially approved campus photographs before any public institutional launch.
