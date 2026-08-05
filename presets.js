const CODE_PRESETS = {
  python_sqli: {
    name: "Python - User Auth (SQL Injection & MD5)",
    language: "python",
    code: `import sqlite3
import hashlib

def login_user(username, password):
    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()
    
    # CRITICAL: Vulnerable to SQL Injection
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
    cursor.execute(query)
    user = cursor.fetchone()
    
    # WARNING: MD5 Hashing is cryptographically insecure
    hashed_input = hashlib.md5(password.encode()).hexdigest()
    
    if user:
        # BUG: Connection is never closed (Resource Leak)
        return {"status": "success", "user": user}
    else:
        return {"status": "failed"}`
  },

  js_async_leak: {
    name: "JavaScript - Async Memory Leak & eval()",
    language: "javascript",
    code: `const globalCache = []; // BAD: Unbounded global memory leak

async function processUserData(userIds) {
    userIds.forEach(async (id) => {
        // ANTI-PATTERN: Async inside forEach loses execution context
        const data = await fetchUserFromAPI(id);
        
        globalCache.push({ id, payload: data });
        
        // CRITICAL: Arbitrary code execution via eval()
        const role = eval("data.role");
        console.log("User role:", role);
    });
}`
  },

  typescript_any: {
    name: "TypeScript - Any Type Abuse & Null Pointer Risk",
    language: "typescript",
    code: `interface UserProfile {
    id: number;
    name: string;
    details?: { email: string };
}

function processProfile(user: any): string {
    // WARNING: Disabling type checking with 'any' defeats TypeScript safety
    const email = user.details.email; // BUG: Potential Cannot read property 'email' of undefined
    
    // CRITICAL: Hardcoded API Secret Key
    const apiKey = "sk_live_992831823910293182";
    
    return email.toLowerCase();
}`
  },

  cpp_memory_leak: {
    name: "C++ - Raw Pointer Allocation & Buffer Overflow",
    language: "cpp",
    code: `#include <iostream>
#include <cstring>

class UserSession {
public:
    char* sessionToken;

    UserSession(const char* token) {
        // WARNING: Manual allocation without std::unique_ptr
        sessionToken = new char[64];
        std::strcpy(sessionToken, token); // CRITICAL: Buffer overflow risk
    }
    // MISSING: Destructor delete[] sessionToken causing Memory Leak
};

void handleRequest() {
    for (int i = 0; i < 100; i++) {
        UserSession* session = new UserSession("AUTH_TOKEN_XYZ");
        // Allocated inside loop without delete
    }
}`
  },

  java_resource_leak: {
    name: "Java - Unclosed File Stream & Swallowed Exception",
    language: "java",
    code: `package com.example;
import java.io.*;

public class DataImporter {
    public void readRecords(String path) {
        try {
            // BAD: Not using try-with-resources (FileInputStream not closed)
            FileInputStream fis = new FileInputStream(path);
            BufferedReader reader = new BufferedReader(new InputStreamReader(fis));
            
            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println("Line: " + line);
            }
        } catch (Exception e) {
            // ANTI-PATTERN: Swallowing exception quietly
            e.printStackTrace();
        }
    }
}`
  },

  go_concurrency: {
    name: "Go - Goroutine Channel Leak & Data Race",
    language: "go",
    code: `package main
import ("fmt"; "time")

var counter int // DATA RACE: Shared variable mutated without sync.Mutex

func worker(ch chan string) {
    for i := 0; i < 100; i++ {
        counter++ // Unsynchronized write
    }
    ch <- "done"
}

func main() {
    ch := make(chan string) // Unbuffered channel
    go worker(ch)
    select {
    case res := <-ch:
        fmt.Println(res)
    case <-time.After(5 * time.Millisecond):
        fmt.Println("Timeout - Goroutine blocked forever!")
    }
}`
  },

  php_rfi_sqli: {
    name: "PHP - Remote File Inclusion & SQL Injection",
    language: "php",
    code: `<?php
$page = $_GET['page'];
// CRITICAL: Remote File Inclusion (RFI) / Local File Inclusion (LFI)
include($page . ".php");

$username = $_POST['username'];
$password = $_POST['password'];

// CRITICAL: SQL Injection vulnerability
$query = "SELECT * FROM users WHERE username = '$username' AND password = '$password'";
$result = mysqli_query($conn, $query);
?>`
  },

  ruby_cmd_injection: {
    name: "Ruby - OS Command Injection",
    language: "ruby",
    code: `class SystemDiagnostics
  def ping_host(user_input)
    # CRITICAL: Unchecked shell execution allows command injection (e.g. 127.0.0.1; rm -rf /)
    output = \`ping -c 1 #{user_input}\`
    puts output
  end
end`
  },

  csharp_insecure_deserialization: {
    name: "C# - Insecure Deserialization & Raw SQL",
    language: "csharp",
    code: `using System;
using System.IO;
using System.Runtime.Serialization.Formatters.Binary;
using System.Data.SqlClient;

public class UserDataHandler {
    public object DeserializePayload(byte[] stream) {
        // CRITICAL: BinaryFormatter is unsafe and enables Remote Code Execution (RCE)
        BinaryFormatter formatter = new BinaryFormatter();
        MemoryStream ms = new MemoryStream(stream);
        return formatter.Deserialize(ms);
    }
}`
  },

  sql_performance: {
    name: "SQL - Unindexed Full Table Scan & DROP Table Risk",
    language: "sql",
    code: `-- BAD PRACTICE: SELECT * prevents index coverage
SELECT * FROM orders 
WHERE YEAR(order_date) = 2026; -- Function call on indexed column prevents index usage

-- CRITICAL: Unbounded DELETE without WHERE clause
DELETE FROM audit_logs;`
  },

  bash_command_injection: {
    name: "Shell/Bash - Unquoted Variable Command Injection",
    language: "bash",
    code: `#!/bin/bash
USER_FILE=$1

# CRITICAL: Unquoted variable expansion allows shell injection
cat $USER_FILE | grep "ERROR" > output.txt

# WARNING: Insecure temporary file creation in shared /tmp
echo "Log processed" > /tmp/app_log.tmp`
  }
};
