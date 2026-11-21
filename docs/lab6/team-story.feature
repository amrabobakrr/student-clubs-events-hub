Feature: RSVP to a club event (HUB-06)
  As a student
  I want to reserve a place at an event
  So that I can plan to attend events with available capacity

  Scenario: RSVP when a seat is available
    Given an approved event has 1 seat remaining
    And I am signed in as a student
    When I RSVP to the event
    Then my RSVP is confirmed
    And the event has 0 seats remaining

  Scenario: Refuse an RSVP when the event is full
    Given an approved event has 0 seats remaining
    And I am signed in as a student
    When I RSVP to the event
    Then my RSVP is refused with a full-capacity message
    And no RSVP is created

  Scenario: Do not create a duplicate RSVP
    Given an approved event has 2 seats remaining
    And I already have a confirmed RSVP for the event
    When I RSVP to the event again
    Then the existing RSVP remains confirmed
    And no duplicate RSVP is created
