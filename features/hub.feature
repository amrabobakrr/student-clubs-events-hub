Feature: Student Clubs & Events Hub
  Students discover clubs and events while staff manage safe event delivery.

  Scenario: Students only see approved events
    Given I am signed in as a student
    When I browse the events
    Then approved events are listed
    And pending event "Line-follower race" is not listed

  Scenario: Club admins submit and Student Affairs approves an event
    Given I am signed in as club admin "amr.admin"
    When I submit a valid event called "BDD approval event"
    Then the event is pending
    When Student Affairs approves the event
    Then the event appears in public discovery

  Scenario: A student takes an available seat
    Given I am signed in as a student
    When I RSVP to event "Golden hour photo walk"
    Then my RSVP status is "going"

  Scenario: A full event waitlist promotes the earliest student
    Given I have created a one-seat approved event
    When student "student" RSVPs and student "student2" joins the waitlist
    And the confirmed student cancels
    Then the waiting student is promoted to "going"

  Scenario: My Events only shows my upcoming RSVPs
    Given I am signed in as a student
    When I RSVP to event "Open debate night"
    Then My Events contains "Open debate night"

  Scenario: Students cannot use staff approval endpoints
    Given I am signed in as a student
    When I request the pending events queue
    Then access is denied
