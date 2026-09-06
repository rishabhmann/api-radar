-- Select all rows
Select * from public."User";
Select * from public."Bookmark";

-- Select rows conditionally
Select * from public."User" where role='ADMIN'

-- count rows
Select COUNT(*) from public."User"

-- Update table
UPDATE public."User"
SET role = 'ADMIN'
where id='0cb56d78-6b3f-4226-9fd8-fef5962e1663'