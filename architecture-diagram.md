# Architecture Diagram

This diagram visualizes the flow of events from the client's HTTP request to the asynchronous background execution.

```mermaid
graph TD
    Client[Client] -->|POST /api/v1/events| ExpressAPI[Express API]
    
    ExpressAPI --> Validate{Validate Request}
    
    Validate -->|Invalid: Missing fields| ErrorResponse[Return HTTP 400 Bad Request]
    Validate -->|Valid| SaveEvent[Save Event to SQLite]
    
    SaveEvent --> CreateNotification[Create Notification record with status 'pending' in SQLite]
    CreateNotification --> PushQueue[Push Notification to in-memory queue array]
    
    PushQueue --> ReturnAccepted[Return HTTP 202 Accepted response immediately]
    ReturnAccepted --> Client
    
    %% Background processing
    subgraph Background Queue Worker
        StartWorker[Worker Loop] --> CheckQueue{Is Queue Empty?}
        CheckQueue -->|Yes| Wait[Wait 500ms and check again]
        Wait --> CheckQueue
        CheckQueue -->|No| Dequeue[Dequeue Notification]
        Dequeue --> Delay[setTimeout Delay 500-1000 ms]
        Delay --> SimulateSend{Simulate dispatch 90% Success / 10% Failure}
        
        SimulateSend -->|Success| CompleteStatus[Update Notification Status to 'completed']
        SimulateSend -->|Failure| FailedStatus[Update Notification Status to 'failed' and increment retry_count]
        
        CompleteStatus --> StartWorker
        FailedStatus --> StartWorker
    end
```
