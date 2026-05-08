// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "hardhat/console.sol";

contract Todo{
    address public owner;

    struct Task{
        string name;
        bool isCompleted;
        address owner;
    }

    Task[] public tasks;

    constructor() {
        owner = msg.sender;
    }

    function createTask(string memory _name) public {
        require(msg.sender == owner, "Only the owner can create tasks");
        require(bytes(_name).length > 0, "Task name cannot be empty");
        tasks.push(Task(_name, false, msg.sender));
    }
    
    function markTaskComplete(uint _index) public {
        require(_index < tasks.length, "Invalid index");
        require(tasks[_index].owner == msg.sender || msg.sender == owner, "Only the owner or the task owner can mark tasks as completed");
        tasks[_index].isCompleted = true;
    }

    function deleteTask(uint _index) public {
        require(_index < tasks.length, "Invalid index");
        require(tasks[_index].owner == msg.sender, "Only the task owner can delete tasks");

        for (uint i = _index; i < tasks.length - 1; i++) {
            tasks[i] = tasks[i + 1];
        }

        tasks.pop();
    }

    function viewAllTasks() public view returns (Task[] memory) {
        return tasks;
    }

}