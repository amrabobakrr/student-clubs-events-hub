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
    When student "mohab" RSVPs and student "yassin" joins the waitlist
    And the confirmed student cancels
    Then the waiting student is promoted to "going"

  Scenario: My Events only shows my upcoming RSVPs
    Given I am signed in as a student
    When I RSVP to event "Golden hour photo walk"
    Then My Events contains "Golden hour photo walk"

  Scenario: Students cannot use staff approval endpoints
    Given I am signed in as a student
    When I request the pending events queue
    Then access is denied

  Scenario: Signing out revokes access to protected information
    Given I am signed in as a student
    When I sign out
    Then my session is ended
